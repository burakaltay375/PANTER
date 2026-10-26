"""API regression tests with isolated in-memory database and storage fakes.

Run from backend/: python -m unittest discover -s tests -v
Requires the application packages plus httpx. No Supabase network calls are made.
"""
import asyncio
import base64
import copy
import importlib.util
import json
import os
import re
import sys
import types
import unittest
import uuid
from pathlib import Path
from unittest.mock import patch

import httpx
from fastapi import HTTPException


def value_at(document, key):
    value = document
    for part in key.split('.'):
        value = value.get(part) if isinstance(value, dict) else None
    return value


def matches(document, query):
    for key, expected in query.items():
        if key == '$or':
            if not any(matches(document, item) for item in expected):
                return False
            continue
        if key == '$and':
            if not all(matches(document, item) for item in expected):
                return False
            continue
        value = value_at(document, key)
        if isinstance(expected, dict):
            for op, arg in expected.items():
                if op == '$in' and value not in arg:
                    return False
                if op == '$nin' and value in arg:
                    return False
                if op == '$ne' and value == arg:
                    return False
                if op == '$gte' and (value is None or value < arg):
                    return False
                if op == '$lte' and (value is None or value > arg):
                    return False
                if op == '$regex' and not re.search(arg, str(value or ''), re.I if expected.get('$options') == 'i' else 0):
                    return False
                if op not in {'$in', '$nin', '$ne', '$gte', '$lte', '$regex', '$options'}:
                    raise AssertionError(f'Unsupported test query operator: {op}')
        elif value != expected:
            return False
    return True


def project(document, projection=None):
    data = copy.deepcopy(document)
    for key, keep in (projection or {}).items():
        if not keep:
            data.pop(key, None)
    return data


class Cursor:
    def __init__(self, docs):
        self.docs = docs

    def sort(self, key, direction=1):
        keys = key if isinstance(key, list) else [(key, direction)]
        for field, order in reversed(keys):
            self.docs.sort(key=lambda item: value_at(item, field) or '', reverse=order == -1)
        return self

    async def to_list(self, length):
        return self.docs[:length]


class Collection:
    def __init__(self):
        self.docs = []

    async def find_one(self, query, projection=None):
        return next((project(d, projection) for d in self.docs if matches(d, query)), None)

    def find(self, query, projection=None):
        return Cursor([project(d, projection) for d in self.docs if matches(d, query)])

    async def insert_one(self, document):
        self.docs.append(copy.deepcopy(document))
        return types.SimpleNamespace(inserted_id=document.get('id'))

    async def count_documents(self, query):
        return sum(matches(d, query) for d in self.docs)

    async def distinct(self, key):
        return list(dict.fromkeys(value_at(d, key) for d in self.docs))

    async def update_one(self, query, update, upsert=False):
        docs = [d for d in self.docs if matches(d, query)]
        if not docs and upsert:
            self.docs.append(copy.deepcopy(query))
            docs = [self.docs[-1]]
        for doc in docs[:1]:
            for op, fields in update.items():
                if op == '$set':
                    doc.update(copy.deepcopy(fields))
                elif op in ('$push', '$addToSet'):
                    for key, value in fields.items():
                        values = doc.setdefault(key, [])
                        if op == '$push' or value not in values:
                            values.append(copy.deepcopy(value))
                else:
                    raise AssertionError(f'Unsupported test update operator: {op}')
        return types.SimpleNamespace(matched_count=min(1, len(docs)))

    async def update_many(self, query, update):
        docs = [d for d in self.docs if matches(d, query)]
        for doc in docs:
            await self.update_one({'id': doc['id']}, update)
        return types.SimpleNamespace(matched_count=len(docs))

    async def delete_one(self, query):
        for index, doc in enumerate(self.docs):
            if matches(doc, query):
                self.docs.pop(index)
                return types.SimpleNamespace(deleted_count=1)
        return types.SimpleNamespace(deleted_count=0)


class MemoryDB:
    def __init__(self):
        self.collections = {}

    def __getattr__(self, name):
        # Any remaining old collection access makes the tests fail immediately.
        if name != 'users' and not name.startswith('panter_'):
            raise AssertionError(f'Unexpected non-Panter collection: {name}')
        return self.collections.setdefault(name, Collection())


class FakeSupabaseClient:
    def __init__(self, database_getter):
        self.database_getter = database_getter

    def table(self, name):
        return FakeSupabaseQuery(self.database_getter(), name)


class FakeSupabaseQuery:
    def __init__(self, database, name):
        self.collection = getattr(database, name)
        self.filters = []
        self.negate_next_filter = False
        self.operation = 'select'
        self.document = None
        self.fields = {}
        self.limit_value = None
        self.ordering = []
        self.range_value = None
        self.count_requested = False
        self.head = False

    def select(self, *args, **kwargs):
        self.operation = 'select'
        self.count_requested = kwargs.get('count') == 'exact'
        self.head = kwargs.get('head', False)
        return self

    def insert(self, document):
        self.operation = 'insert'
        self.document = copy.deepcopy(document)
        return self

    def update(self, fields):
        self.operation = 'update'
        self.fields = copy.deepcopy(fields)
        return self

    def delete(self):
        self.operation = 'delete'
        return self

    def eq(self, field, value):
        self.filters.append((field, 'eq', value))
        return self

    def neq(self, field, value):
        self.filters.append((field, 'neq', value))
        return self

    def gte(self, field, value):
        self.filters.append((field, 'gte', value))
        return self

    def lte(self, field, value):
        self.filters.append((field, 'lte', value))
        return self

    def is_(self, field, value):
        self.filters.append((field, 'is', value))
        return self

    def ilike(self, field, value):
        self.filters.append((field, 'ilike', value))
        return self

    def in_(self, field, value):
        operator = 'not_in' if self.negate_next_filter else 'in'
        self.negate_next_filter = False
        self.filters.append((field, operator, value))
        return self

    @property
    def not_(self):
        self.negate_next_filter = True
        return self

    def order(self, field, desc=False):
        self.ordering.append((field, desc))
        return self

    def limit(self, value):
        self.limit_value = value
        return self

    def range(self, start, end):
        self.range_value = (start, end)
        return self

    @staticmethod
    def _value(row, field):
        if '->' not in field:
            return row.get(field)
        parts = field.replace('->>', '->').split('->')
        value = row
        for part in parts:
            value = value.get(part) if isinstance(value, dict) else None
        return value

    def execute(self):
        if self.operation == 'insert':
            self.collection.docs.append(self.document)
            return types.SimpleNamespace(data=[copy.deepcopy(self.document)], count=1)
        rows = self.collection.docs
        for field, operator, value in self.filters:
            def matches(row):
                actual = self._value(row, field)
                if operator == 'eq':
                    return actual == value
                if operator == 'neq':
                    return actual != value
                if operator == 'in':
                    return actual in value
                if operator == 'not_in':
                    return actual not in value
                if operator == 'gte':
                    return actual is not None and actual >= value
                if operator == 'lte':
                    return actual is not None and actual <= value
                if operator == 'is':
                    return (actual is None) == (value == 'null')
                if operator == 'ilike':
                    needle = value.strip('%').casefold()
                    return needle in str(actual or '').casefold()
                return False
            rows = [row for row in rows if matches(row)]
        if self.operation == 'update':
            for row in rows:
                row.update(copy.deepcopy(self.fields))
            return types.SimpleNamespace(data=copy.deepcopy(rows), count=len(rows))
        if self.operation == 'delete':
            for row in rows:
                self.collection.docs.remove(row)
            return types.SimpleNamespace(data=copy.deepcopy(rows), count=len(rows))
        rows = copy.deepcopy(rows)
        for field, desc in reversed(self.ordering):
            rows.sort(key=lambda row: row.get(field) or '', reverse=desc)
        if self.range_value:
            start, end = self.range_value
            rows = rows[start:end + 1]
        if self.limit_value is not None:
            rows = rows[:self.limit_value]
        return types.SimpleNamespace(data=None if self.head else rows, count=len(rows) if self.count_requested or self.head else None)


def load_server():
    supabase_module = types.ModuleType('supabase')
    supabase_module.Client = object
    supabase_module.create_client = lambda *args, **kwargs: FakeSupabaseClient(lambda: MemoryDB())
    env = {'SYSTEM_ADMIN_EMAIL': '', 'SYSTEM_ADMIN_PASSWORD': '',
           'SUPABASE_URL': 'https://example.supabase.co',
           'SUPABASE_SECRET_KEY': 'test-only-not-a-real-secret',
           'JWT_SECRET': 'panter-api-regression-test-secret-only-2026'}
    spec = importlib.util.spec_from_file_location('panter_test_server', Path(__file__).resolve().parents[1] / 'server.py')
    module = importlib.util.module_from_spec(spec)
    sys.modules.pop('supabase_db', None)
    sys.modules.pop('cv_storage', None)
    with patch.dict(sys.modules, {'supabase': supabase_module}), patch.dict(os.environ, env), patch('dotenv.load_dotenv'):
        spec.loader.exec_module(module)
        module.validate_cv = sys.modules['cv_storage'].validate_cv
    return module


server = load_server()
validate_cv = server.validate_cv


class CvStorageValidationTests(unittest.TestCase):
    def test_pdf_validation_checks_extension_mime_data_uri_and_signature(self):
        encoded = base64.b64encode(b'%PDF-1.4\nfixture').decode()
        content, extension, mime_type = validate_cv(
            'cv.pdf',
            f'data:application/pdf;base64,{encoded}',
            'application/pdf',
        )
        self.assertTrue(content.startswith(b'%PDF-'))
        self.assertEqual(extension, '.pdf')
        self.assertEqual(mime_type, 'application/pdf')

        with self.assertRaises(HTTPException):
            validate_cv('cv.pdf', f'data:text/plain;base64,{encoded}', 'application/pdf')
        with self.assertRaises(HTTPException):
            validate_cv('cv.pdf', 'data:application/pdf;base64,UGFudGVy', 'application/pdf')


class PanterRegressionTests(unittest.IsolatedAsyncioTestCase):
    @classmethod
    def setUpClass(cls):
        cls.password_hash = server.hash_password('test-password')

    async def asyncSetUp(self):
        server.public_rate_limiter.clear()
        server.db = MemoryDB()
        server.supabase = FakeSupabaseClient(lambda: server.db)
        self.storage = {}

        async def upload_cv(file_name, data_uri, mime_type):
            self.storage['applications/test.pdf'] = base64.b64decode(data_uri.split(',', 1)[1])
            return 'applications/test.pdf'

        async def download_cv(storage_path):
            return self.storage[storage_path]

        async def delete_cv(storage_path):
            self.storage.pop(storage_path, None)

        async def get_one(table, field, value):
            return await getattr(server.db, table).find_one({field: value})

        server.upload_cv = upload_cv
        server.download_cv = download_cv
        server.delete_cv = delete_cv
        server.get_one = get_one
        server.SYSTEM_ADMIN_EMAIL = ''
        server.SYSTEM_ADMIN_PASSWORD = ''
        self.client = httpx.AsyncClient(transport=httpx.ASGITransport(app=server.app), base_url='http://test')
        self.admin = {'id': 'admin-1', 'email': 'admin@example.com', 'name': 'Panter Admin',
                      'role': 'system_admin', 'active': True, 'password_hash': self.password_hash}
        await server.db.users.insert_one(self.admin)
        self.headers = {'Authorization': 'Bearer ' + server.make_token(self.admin['id'])}

    async def asyncTearDown(self):
        await self.client.aclose()

    async def test_supabase_repository_handles_jsonb_crud_and_filters(self):
        database = server.SupabaseDatabase(server.supabase)
        projects = database.panter_projects
        await projects.insert_one({
            'id': 'project-1',
            'project_status': 'Active',
            'created_at': '2026-10-11T10:00:00+00:00',
            'employees': ['guard-1'],
        })

        active = await projects.find_one({'project_status': 'Active'})
        self.assertEqual(active['id'], 'project-1')
        self.assertEqual(
            await projects.count_documents({'project_status': {'$in': ['Active']}}),
            1,
        )

        await projects.update_one(
            {'id': 'project-1'},
            {'$set': {'project_status': 'Passive'}, '$addToSet': {'employees': 'guard-1'}},
        )
        updated = await projects.find_one({'project_status': 'Passive'})
        self.assertEqual(updated['employees'], ['guard-1'])

    async def test_supabase_repository_preserves_jsonb_employee_profile_fields(self):
        database = server.SupabaseDatabase(server.supabase)
        users = database.users
        await users.insert_one({
            'id': 'staff-1',
            'email': 'staff@example.com',
            'name': 'Guard',
            'role': 'staff',
            'active': True,
            'armed': True,
            'assigned_projects': ['project-1'],
        })

        staff = await users.find_one({'id': 'staff-1'})
        self.assertTrue(staff['armed'])
        self.assertEqual(staff['assigned_projects'], ['project-1'])

        await users.update_one(
            {'id': 'staff-1'},
            {'$addToSet': {'assigned_projects': 'project-2'}},
        )
        staff = await users.find_one({'id': 'staff-1'})
        self.assertEqual(staff['assigned_projects'], ['project-1', 'project-2'])

    async def test_all_original_panter_routes_remain_and_no_other_business_routes_exist(self):
        expected = {tuple(row) for row in json.loads((Path(__file__).parent / 'panter_routes.json').read_text())}
        schema = server.app.openapi()
        actual = {(method.upper(), path) for path, methods in schema['paths'].items() for method in methods}
        self.assertEqual(actual, expected | {('POST', '/api/auth/login'), ('GET', '/api/auth/me')})
        self.assertEqual(len(expected), 56)
        for path in ('/api/hotels/active', '/api/public/reservations', '/api/manager/rooms', '/api/chat', '/api/identity/me'):
            self.assertEqual((await self.client.get(path)).status_code, 404)

    async def test_login_needs_no_property_selection_and_rejects_invalid_credentials(self):
        for role in ('system_admin', 'operations_manager', 'staff'):
            server.db.users.docs[0]['role'] = role
            result = await self.client.post('/api/auth/login', json={'email': ' ADMIN@example.com ', 'password': 'test-password'})
            self.assertEqual(result.status_code, 200, result.text)
            data = result.json()
            self.assertEqual(data['user']['role'], role)
            self.assertNotIn('password_hash', data['user'])
            me = await self.client.get('/api/auth/me', headers={'Authorization': 'Bearer ' + data['token']})
            self.assertEqual(me.status_code, 200)
        bad = await self.client.post('/api/auth/login', json={'email': self.admin['email'], 'password': 'wrong'})
        self.assertEqual(bad.status_code, 401)
        missing = await self.client.post('/api/auth/login', json={'email': 'missing@example.com', 'password': 'wrong'})
        self.assertEqual(missing.status_code, 401)
        server.db.users.docs[0]['active'] = False
        inactive = await self.client.post('/api/auth/login', json={'email': self.admin['email'], 'password': 'test-password'})
        self.assertEqual(inactive.status_code, 403)

    async def test_removed_roles_cannot_login_or_reuse_a_valid_token(self):
        for role in ('guest', 'hotel_manager', 'admin', 'unknown'):
            server.db.users.docs[0]['role'] = role
            result = await self.client.post('/api/auth/login', json={'email': self.admin['email'], 'password': 'test-password'})
            self.assertEqual(result.status_code, 403)
            result = await self.client.get('/api/panter/admin/dashboard', headers=self.headers)
            self.assertEqual(result.status_code, 403)
        self.assertEqual((await self.client.get('/api/panter/admin/dashboard')).status_code, 401)
        self.assertEqual((await self.client.get('/api/panter/admin/dashboard', headers={'Authorization': 'Bearer invalid'})).status_code, 401)

    async def test_staff_cannot_use_administrator_endpoints(self):
        server.db.users.docs[0]['role'] = 'staff'
        response = await self.client.get('/api/panter/admin/employees', headers=self.headers)
        self.assertEqual(response.status_code, 403)

    async def test_operations_manager_can_use_admin_read_endpoints(self):
        server.db.users.docs[0]['role'] = 'operations_manager'
        response = await self.client.get('/api/panter/admin/employees', headers=self.headers)
        self.assertEqual(response.status_code, 200, response.text)

    async def test_public_inputs_are_validated_and_rate_limited(self):
        invalid_request = await self.client.post(
            '/api/panter/requests',
            json={'type': 'quotation', 'source': 'x' * 101, 'payload': {}},
        )
        self.assertEqual(invalid_request.status_code, 422)

        invalid_event = await self.client.post(
            '/api/panter/operation-events',
            json={'title': 'Synthetic event', 'date': 'not-a-date'},
        )
        self.assertEqual(invalid_event.status_code, 422)

        responses = []
        for _ in range(11):
            responses.append(await self.client.post(
                '/api/auth/login',
                json={'email': 'missing@example.com', 'password': 'synthetic-invalid'},
            ))
        self.assertTrue(all(response.status_code == 401 for response in responses[:10]))
        self.assertEqual(responses[10].status_code, 429)
        self.assertIn('Retry-After', responses[10].headers)

    async def test_public_body_guard_enforces_sizes_and_replays_bounded_bodies(self):
        async def invoke(headers, body, ip):
            received = bytearray()

            async def inner(scope, receive, send):
                while True:
                    message = await receive()
                    received.extend(message.get('body', b''))
                    if not message.get('more_body', False):
                        break
                await send({
                    'type': 'http.response.start',
                    'status': 200,
                    'headers': [],
                })
                await send({
                    'type': 'http.response.body',
                    'body': bytes(received),
                })

            sent = []
            messages = [{'type': 'http.request', 'body': body, 'more_body': False}]

            async def receive():
                return messages.pop(0)

            async def send(message):
                sent.append(message)

            scope = {
                'type': 'http',
                'method': 'POST',
                'path': '/api/auth/login',
                'headers': headers,
                'client': (ip, 12345),
            }
            await server.PublicEndpointGuard(inner)(scope, receive, send)
            return sent, bytes(received)

        normal, replayed = await invoke(
            [(b'content-length', b'2')],
            b'{}',
            '192.0.2.101',
        )
        self.assertEqual(normal[0]['status'], 200)
        self.assertEqual(replayed, b'{}')

        too_large, _ = await invoke(
            [(b'content-length', str(16 * 1024 + 1).encode())],
            b'',
            '192.0.2.102',
        )
        self.assertEqual(too_large[0]['status'], 413)

        invalid_length, _ = await invoke(
            [(b'content-length', b'invalid')],
            b'{}',
            '192.0.2.103',
        )
        self.assertEqual(invalid_length[0]['status'], 400)

        actual_too_large, _ = await invoke(
            [],
            b'x' * (16 * 1024 + 1),
            '192.0.2.104',
        )
        self.assertEqual(actual_too_large[0]['status'], 413)

    async def test_distributed_rate_limiter_and_production_configuration(self):
        class RedisStub:
            def __init__(self):
                self.count = 0
                self.keys = []

            async def eval(self, script, key_count, key, window_ms):
                self.keys.append(key)
                self.count += 1
                return self.count, window_ms

        redis = RedisStub()
        limiter = server.RedisRateLimiter(redis)
        self.assertEqual(await limiter.check(('192.0.2.1', 'auth-login'), 1, 60), (True, 60))
        self.assertEqual(await limiter.check(('192.0.2.1', 'auth-login'), 1, 60), (False, 60))
        self.assertEqual(redis.keys[0], redis.keys[1])
        self.assertNotIn('192.0.2.1', redis.keys[0])

        class FailingRedis:
            async def eval(self, script, key_count, key, window_ms):
                raise server.RedisError('synthetic Redis outage')

        with self.assertRaises(server.RateLimiterUnavailable):
            await server.RedisRateLimiter(FailingRedis()).check(
                ('192.0.2.2', 'auth-login'),
                10,
                60,
            )

        with self.assertRaisesRegex(RuntimeError, 'RATE_LIMIT_REDIS_URL'):
            await server.configure_rate_limiter('production', '')
        with self.assertRaisesRegex(RuntimeError, 'TLS'):
            await server.configure_rate_limiter('production', 'redis://synthetic.invalid')

    async def test_production_uses_redis_and_endpoint_policies_cover_sensitive_routes(self):
        class RedisStub:
            def __init__(self):
                self.closed = False

            async def ping(self):
                return True

            async def aclose(self):
                self.closed = True

        redis = RedisStub()
        original_limiter = server.public_rate_limiter
        with patch.object(server, 'from_url', return_value=redis):
            try:
                await server.configure_rate_limiter('production', 'rediss://synthetic.invalid')
                self.assertIsInstance(server.public_rate_limiter, server.RedisRateLimiter)
                self.assertEqual(
                    server.PublicEndpointGuard.policy_for('/api/panter/admin/cvs', 'POST'),
                    ('cv-upload', 5, 60, 7_200_000),
                )
                self.assertEqual(
                    server.PublicEndpointGuard.policy_for('/api/panter/admin/ai/documents', 'POST'),
                    ('ai-document-upload', 5, 60, 8 * 1024 * 1024),
                )
                await server.on_shutdown()
                self.assertTrue(redis.closed)
            finally:
                server.public_rate_limiter = original_limiter
                server.redis_rate_limiter_client = None

    async def test_production_cors_requires_explicit_https_origins(self):
        with self.assertRaisesRegex(RuntimeError, 'explicit HTTPS'):
            server.resolve_cors_origins('production', None)
        with self.assertRaisesRegex(RuntimeError, 'HTTPS'):
            server.resolve_cors_origins('production', 'http://panter.example')
        with self.assertRaisesRegex(RuntimeError, 'localhost'):
            server.resolve_cors_origins('production', 'https://localhost:3000')
        self.assertEqual(
            server.resolve_cors_origins('production', 'https://panter.example'),
            ['https://panter.example'],
        )
        self.assertEqual(
            server.resolve_cors_origins('development', None),
            ['http://localhost:3000', 'http://127.0.0.1:3000'],
        )

    async def test_security_headers_are_added_and_hsts_is_production_only(self):
        original_environment = server.APP_ENV

        async def app(scope, receive, send):
            await send({'type': 'http.response.start', 'status': 200, 'headers': []})
            await send({'type': 'http.response.body', 'body': b'ok'})

        async def invoke(environment):
            server.APP_ENV = environment
            messages = []

            async def receive():
                return {'type': 'http.request', 'body': b'', 'more_body': False}

            async def send(message):
                messages.append(message)

            await server.SecurityHeadersMiddleware(app)(
                {'type': 'http', 'method': 'GET', 'path': '/'}, receive, send
            )
            return dict(messages[0]['headers'])

        try:
            development_headers = await invoke('development')
            self.assertEqual(development_headers[b'x-content-type-options'], b'nosniff')
            self.assertNotIn(b'strict-transport-security', development_headers)
            production_headers = await invoke('production')
            self.assertEqual(
                production_headers[b'strict-transport-security'],
                b'max-age=31536000; includeSubDomains',
            )
            self.assertEqual(production_headers[b'x-frame-options'], b'DENY')
        finally:
            server.APP_ENV = original_environment

    async def test_forwarded_ip_is_used_only_for_trusted_proxy_peers(self):
        original_networks = server.trusted_proxy_networks
        server.trusted_proxy_networks = (server.ipaddress.ip_network('10.20.0.0/16'),)
        try:
            headers = {b'x-forwarded-for': b'198.51.100.25, 203.0.113.8'}
            self.assertEqual(
                server.PublicEndpointGuard.client_ip(
                    {'client': ('10.20.0.10', 1234)},
                    headers,
                ),
                '203.0.113.8',
            )
            self.assertEqual(
                server.PublicEndpointGuard.client_ip(
                    {'client': ('198.51.100.90', 1234)},
                    headers,
                ),
                '198.51.100.90',
            )
            self.assertEqual(
                server.PublicEndpointGuard.client_ip(
                    {'client': ('10.20.0.10', 1234)},
                    {b'x-forwarded-for': b'not-an-ip'},
                ),
                '10.20.0.10',
            )
        finally:
            server.trusted_proxy_networks = original_networks

    async def test_rate_limiter_outage_fails_closed(self):
        class UnavailableLimiter:
            async def check(self, key, limit, window_seconds):
                raise server.RateLimiterUnavailable

        original_limiter = server.public_rate_limiter
        server.public_rate_limiter = UnavailableLimiter()
        try:
            response = await self.client.post(
                '/api/panter/requests',
                json={'type': 'quotation', 'payload': {}},
            )
            self.assertEqual(response.status_code, 503)
        finally:
            server.public_rate_limiter = original_limiter

    async def test_cors_keeps_local_development_origin(self):
        response = await self.client.options(
            '/api/panter/requests',
            headers={
                'Origin': 'http://localhost:3000',
                'Access-Control-Request-Method': 'POST',
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers.get('access-control-allow-origin'),
            'http://localhost:3000',
        )

    async def test_startup_never_creates_or_changes_accounts(self):
        server.db = MemoryDB()
        await server.on_start()
        self.assertEqual(server.db.collections, {})
        server.SYSTEM_ADMIN_EMAIL = 'owner@example.com'
        await server.on_start()
        self.assertEqual(server.db.users.docs, [])
        server.SYSTEM_ADMIN_PASSWORD = 'configured-password'
        await server.on_start()
        await server.on_start()
        self.assertEqual(server.db.users.docs, [])
        existing = {'id': 'existing-admin', 'email': 'owner@example.com',
                    'password_hash': self.password_hash, 'role': 'system_admin'}
        await server.db.users.insert_one(existing)
        await server.on_start()
        self.assertEqual(server.db.users.docs[0]['password_hash'], self.password_hash)

    async def test_startup_does_not_repurpose_an_unrelated_account(self):
        server.SYSTEM_ADMIN_EMAIL = self.admin['email']
        server.SYSTEM_ADMIN_PASSWORD = 'different-password'
        server.db.users.docs[0]['role'] = 'staff'
        with self.assertRaises(RuntimeError):
            await server.on_start()
        self.assertEqual(server.db.users.docs[0]['password_hash'], self.password_hash)

    async def test_public_requests_and_inspection_calendar_reach_admin(self):
        for kind in ('quotation', 'recruitment', 'inspection'):
            response = await self.client.post('/api/panter/requests', json={'type': kind, 'payload': {'name': 'Test Customer', 'preferredDate': '2026-10-12'}})
            self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(len(server.db.panter_operations_calendar.docs), 1)
        dashboard = await self.client.get('/api/panter/admin/dashboard', headers=self.headers)
        self.assertEqual(dashboard.status_code, 200, dashboard.text)
        self.assertEqual(dashboard.json()['statistics']['total_requests'], 3)
        self.assertEqual(dashboard.json()['new_quotation_requests'], 1)
        self.assertEqual(len((await self.client.get('/api/panter/admin/inspection-requests', headers=self.headers)).json()), 1)

    async def test_public_chat_messages_are_saved_idempotently_without_file_data(self):
        session_id = 'e64f265a-5471-4a07-9516-c0a68579657c'
        messages = [
            {
                'id': '99b2db85-f74c-4c31-8a76-f8a06a2a5221',
                'role': 'user',
                'content': 'Synthetic chat prompt',
                'data_uri': 'must-not-be-stored',
            },
            {
                'id': 'af712940-2c43-4d62-9708-f950221ec44f',
                'role': 'assistant',
                'content': 'Synthetic rule-based response',
            },
        ]
        saved = await self.client.post(
            '/api/panter/chat/messages',
            json={'session_id': session_id, 'messages': messages},
        )
        self.assertEqual(saved.status_code, 200, saved.text)
        self.assertEqual(saved.json(), {'saved': 2})
        self.assertEqual(len(server.db.panter_chat_messages.docs), 2)
        self.assertNotIn('data_uri', server.db.panter_chat_messages.docs[0])

        duplicate = await self.client.post(
            '/api/panter/chat/messages',
            json={'session_id': session_id, 'messages': messages},
        )
        self.assertEqual(duplicate.status_code, 200, duplicate.text)
        self.assertEqual(duplicate.json(), {'saved': 0})
        self.assertEqual(len(server.db.panter_chat_messages.docs), 2)

        conversations = await self.client.get(
            '/api/panter/admin/ai/conversations',
            headers=self.headers,
        )
        self.assertEqual(conversations.status_code, 200, conversations.text)
        self.assertEqual(conversations.json()[0]['session_id'], session_id)
        self.assertEqual(conversations.json()[0]['message_count'], 2)

        invalid_role = await self.client.post(
            '/api/panter/chat/messages',
            json={
                'session_id': session_id,
                'messages': [{
                    'id': '9e11af47-0fc6-47df-a8ea-b6f497915baf',
                    'role': 'system',
                    'content': 'not accepted',
                }],
            },
        )
        self.assertEqual(invalid_role.status_code, 422)

    async def test_public_chat_history_rate_limit_returns_429(self):
        responses = []
        for _ in range(21):
            responses.append(await self.client.post(
                '/api/panter/chat/messages',
                json={
                    'session_id': str(uuid.uuid4()),
                    'messages': [{
                        'id': str(uuid.uuid4()),
                        'role': 'user',
                        'content': 'Synthetic message',
                    }],
                },
            ))
        self.assertTrue(all(response.status_code == 200 for response in responses[:20]))
        self.assertEqual(responses[20].status_code, 429)
        self.assertIn('Retry-After', responses[20].headers)

    async def test_cv_upload_and_download(self):
        pdf = base64.b64encode(b'%PDF-1.4\nPanter').decode()
        payload = {'candidate_name': 'Candidate', 'file_name': 'cv.pdf', 'mime_type': 'application/pdf', 'data_uri': f'data:application/pdf;base64,{pdf}'}
        response = await self.client.post('/api/panter/admin/cvs', json=payload, headers=self.headers)
        self.assertEqual(response.status_code, 200, response.text)
        self.assertNotIn('data_uri', response.json())
        listed = await self.client.get('/api/panter/admin/cvs', headers=self.headers)
        self.assertEqual(listed.status_code, 200, listed.text)
        self.assertNotIn('data_uri', listed.json()[0])
        cv_id = response.json()['id']
        detail = await self.client.get(f'/api/panter/admin/cvs/{cv_id}', headers=self.headers)
        self.assertEqual(detail.status_code, 200, detail.text)
        self.assertNotIn('data_uri', detail.json())
        downloaded = await self.client.get(f'/api/panter/admin/cvs/{cv_id}/download', headers=self.headers)
        self.assertEqual(downloaded.content, base64.b64decode(pdf))
        hired = await self.client.post(f'/api/panter/admin/cvs/{cv_id}/hire', json={}, headers=self.headers)
        self.assertEqual(hired.status_code, 200, hired.text)
        self.assertEqual(hired.json()['status'], 'Hired')

    async def test_docs_is_available_without_database_writes(self):
        response = await self.client.get('/docs')
        self.assertEqual(response.status_code, 200)

    async def test_operations_calendar_create_update_delete(self):
        response = await self.client.post('/api/panter/operation-events', json={'title': 'Site Visit', 'date': '2026-10-12', 'event_type': 'Site Survey'})
        self.assertEqual(response.status_code, 200, response.text)
        event_id = response.json()['id']
        response = await self.client.patch(f'/api/panter/admin/appointments/{event_id}', json={'status': 'Confirmed'}, headers=self.headers)
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()['status'], 'Confirmed')
        self.assertEqual((await self.client.delete(f'/api/panter/admin/appointments/{event_id}', headers=self.headers)).status_code, 200)

    async def test_project_and_shift_generation_with_operations_manager(self):
        server.db.users.docs[0]['role'] = 'operations_manager'
        project_body = {'project_name': 'Site A', 'customer_company_name': 'Customer', 'project_start_date': '2026-10-12',
                        'personnel_requirements': {'total_required_personnel': 1, 'required_unarmed_security_guards': 1},
                        'shift_configuration': {'number_of_shifts': 1, 'morning_shift_start': '08:00', 'morning_shift_end': '16:00'}}
        created = await self.client.post('/api/panter/admin/projects', json=project_body, headers=self.headers)
        self.assertEqual(created.status_code, 200, created.text)
        employee = {'id': 'guard-1', 'name': 'Guard', 'role': 'staff', 'active': True, 'armed': False, 'maximum_working_hours': 45}
        await server.db.users.insert_one(employee)
        shift_body = {'project': 'Site A', 'date_range': {'start': '2026-10-12', 'end': '2026-10-12'},
                      'shift_times': [{'name': 'Day', 'start': '08:00', 'end': '16:00'}],
                      'required_number_of_employees': 1, 'employees': [{'id': 'guard-1', 'name': 'Guard'}]}
        plan = await self.client.post('/api/panter/admin/shift-plans/generate', json=shift_body, headers=self.headers)
        self.assertEqual(plan.status_code, 200, plan.text)
        plan_id = plan.json()['id']
        self.assertTrue(plan.json()['options'])
        approved = await self.client.post(f'/api/panter/admin/shift-plans/{plan_id}/approve', headers=self.headers)
        self.assertEqual(approved.status_code, 200, approved.text)
        exported = await self.client.get(f'/api/panter/admin/shift-plans/{plan_id}/export?format=excel', headers=self.headers)
        self.assertEqual(exported.status_code, 200, exported.text)
        server.db.users.docs[0]['role'] = 'staff'
        self.assertEqual((await self.client.post('/api/panter/admin/shift-plans/generate', json=shift_body, headers=self.headers)).status_code, 403)

    async def test_ai_storage_uses_only_panter_collections(self):
        await server.db.panter_chat_messages.insert_one({'session_id': 'panter-session', 'id': 'msg', 'role': 'user', 'content': 'Security quote', 'created_at': '2026-10-11'})
        conversations = await self.client.get('/api/panter/admin/ai/conversations', headers=self.headers)
        self.assertEqual(conversations.status_code, 200, conversations.text)
        self.assertEqual(conversations.json()[0]['session_id'], 'panter-session')
        result = await self.client.put('/api/panter/admin/ai/knowledge', json={'content': 'Panter services'}, headers=self.headers)
        self.assertEqual(result.status_code, 200)
        result = await self.client.get('/api/panter/admin/ai/knowledge', headers=self.headers)
        self.assertEqual(result.json()['content'], 'Panter services')

    async def test_all_admin_get_routes_handle_an_empty_database(self):
        for path, methods in server.app.openapi()['paths'].items():
            if 'get' not in methods or '/panter/' not in path:
                continue
            with self.subTest(path=path):
                url = re.sub(r'\{[^}]+\}', 'missing-id', path)
                response = await self.client.get(url, headers=self.headers)
                self.assertIn(response.status_code, (200, 404), response.text)


if __name__ == '__main__':
    unittest.main()
