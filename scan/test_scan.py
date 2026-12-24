"""Run from scan/ with python -m unittest."""
from io import BytesIO
from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import patch
import cv2
import numpy as np
import server


class Scanner(TestCase):
    def test_classes(self):
        net = SimpleNamespace(task='segment',names=list(reversed(server.LABELS)))
        self.assertEqual(server.validate(net),[3,2,1,0])
        net.task = 'detect'
        with self.assertRaises(ValueError):
            server.validate(net)
        net.task,net.names = 'segment',['coconut_tree']
        with self.assertRaises(ValueError):
            server.validate(net)

    def test_mask(self):
        poly = np.array([[10,10],[50,40],[10,40]])
        box = SimpleNamespace(xywh=np.array([[30,25,40,30]]),cls=np.array(2),conf=np.array(.82))
        result = SimpleNamespace(boxes=[box],masks=SimpleNamespace(xy=[poly]))
        net = SimpleNamespace(predict=lambda *args,**kwargs:[result])
        with patch.object(server,'model',net),patch.object(server,'order',[3,2,1,0],create=True):
            self.assertEqual(server.predict(np.zeros((100,100,3),dtype=np.uint8)),
                [dict(label=1,score=.82,polygon=poly.tolist())])

    def test_upload(self):
        client = server.app.test_client()
        with patch.object(server,'model',None):
            self.assertFalse(client.get('/api/status').json['ai'])
            self.assertEqual(client.get('/server.py').status_code,404)
            self.assertEqual(client.post('/api/scan',data={'file':(BytesIO(b'bad'),'x.jpg')}).status_code,422)
            with open(server.ROOT/'sample.webp','rb') as f:
                response = client.post('/api/scan',data={'file':f})
            self.assertIsNone(response.json['regions'])
