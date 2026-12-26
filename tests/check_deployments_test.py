"""Offline regression cases for optional public URL checker."""
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('checker',Path(__file__).resolve().parents[1]/'scripts'/'check_deployments.py')
checker=importlib.util.module_from_spec(spec);spec.loader.exec_module(checker)
class CheckTest(unittest.TestCase):
    record={'name':'portfolio-lab','branch':'main','demo':'https://bsse23-060.github.io/portfolio-lab/'}
    def test_link_and_status(self):
        def reader(url,body=False):
            return (200,('[Live]('+self.record['demo']+')').encode() if body else b'')
        self.assertTrue(checker.check(self.record,reader)[1])
        self.assertFalse(checker.check(self.record,lambda u,body=False:(404,b''))[1])
        self.assertFalse(checker.check(self.record,lambda u,body=False:(200,b'https://bsse23-060.github.io/portfolio-lab/not-a-link'))[1])
    def test_bad_records_and_network_errors(self):
        self.assertFalse(checker.check(None,lambda *_:self.fail('network access'))[1])
        self.assertFalse(checker.check({**self.record,'name':'../foo'},lambda *_:self.fail('network access'))[1])
        def rejected(*args,**kwargs):raise OSError('network unavailable')
        self.assertIn('unverified',checker.check(self.record,rejected)[2])
    def test_redirect_is_rejected_and_response_body_bounded(self):
        self.assertIsNone(checker.NoRedirect().redirect_request(None,None,302,'',{},'https://example.test'))
        class Response:
            status=200
            def __enter__(self):return self
            def __exit__(self,*args):pass
            def geturl(self):return CheckTest.record['demo']
            def read(self,n):self.n=n;return b'x'*n
        response=Response()
        with patch.object(checker.OPENER,'open',return_value=response):
            self.assertEqual(checker.read(self.record['demo']),(200,b''))
            self.assertFalse(hasattr(response,'n'))
            with self.assertRaises(ValueError):checker.read(self.record['demo'],body=True)
            self.assertEqual(response.n,checker.MAX_README_BYTES+1)
if __name__=='__main__':unittest.main()
