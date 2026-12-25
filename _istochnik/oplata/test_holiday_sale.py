"""Run from any directory: python -m unittest discover -s _istochnik/oplata -p test_holiday_sale.py."""
import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('memoria_payments', Path(__file__).with_name('index.py'))
payments = importlib.util.module_from_spec(spec)
spec.loader.exec_module(payments)
PRICES = json.loads((ROOT / 'prices.json').read_text(encoding='utf-8'))
START, END = 1797800400, 1798232400

class HolidaySaleTests(unittest.TestCase):
    def amount(self, lines, now=START, promo=''):
        with patch.object(payments.time, 'time', return_value=now):
            return payments.build_order({'items': lines, 'promo': promo}, PRICES)

    def test_quantity_thresholds_and_regular_prices(self):
        for quantity, expected in [(1,1650),(2,3300),(3,4207.5),(4,5610),(5,6600),(6,7920)]:
            with self.subTest(quantity=quantity):
                receipt, _, total = self.amount([{'sku':'MEM-009','q':quantity}])
                self.assertEqual(total, expected)
                self.assertEqual(total, round(sum(x['amount']*x['quantity'] for x in receipt),2))
        self.assertEqual(PRICES['MEM-009']['price'],1650)

    def test_exact_moscow_boundaries(self):
        lines=[{'sku':'MEM-009','q':3}]
        for now, expected in [(START-1,4950),(START,4207.5),(END-1,4207.5),(END,4950)]:
            with self.subTest(now=now): self.assertEqual(self.amount(lines,now)[2],expected)

    def test_advents_and_certificates_do_not_qualify_or_get_discount(self):
        lines=[{'sku':'MEM-009','q':2},{'sku':'MEM-200','q':3},{'sku':'CERT-3000-E','q':1}]
        self.assertEqual(self.amount(lines)[2],45270)
        self.assertEqual(self.amount(lines,promo='MEMORIA10')[2],44940)
        receipt,_,total=self.amount([{'sku':'MEM-009','q':5},{'sku':'MEM-200','q':1}])
        self.assertEqual(total,19590)
        self.assertEqual(receipt[1]['amount'],12990)

    def test_discounts_do_not_stack(self):
        for quantity,expected in [(2,2970),(3,4207.5),(5,6600)]:
            self.assertEqual(self.amount([{'sku':'MEM-009','q':quantity}],promo='MEMORIA10')[2],expected)

    def test_bank_receipt_and_first_order_promo(self):
        captured=[]
        def bank(url,data=None,**kwargs):
            captured.append(data['Data'])
            return {'Data':{'paymentLink':'https://example.com/test','operationId':'TEST'}}
        body={'items':[{'sku':'MEM-009','q':5},{'sku':'MEM-200','q':1}], 'promo':'MEMORIA10',
              'expectedTotal':19590,'email':'buyer@example.com','phone':'+79990000000'}
        event={'httpMethod':'POST','headers':{'origin':payments.SITE},'body':json.dumps(body)}
        with patch.object(payments.time,'time',return_value=START), patch.object(payments,'_prices',return_value=PRICES), patch.object(payments,'_ids',return_value=('TEST','TEST')), patch.object(payments,'_promo_used') as used, patch.object(payments,'_req',side_effect=bank), patch.object(payments,'_queue_order') as queued:
            result=payments.handler(event,None)
        self.assertEqual(result['statusCode'],200)
        used.assert_not_called()
        self.assertEqual(captured[0]['amount'],19590)
        self.assertEqual(captured[0]['Items'][0]['amount'],1320)
        self.assertEqual(captured[0]['Items'][1]['amount'],12990)
        self.assertNotIn('промокод',captured[0]['purpose'])
        self.assertEqual(queued.call_args[0][0]['email'],body['email'])

    def test_expired_quote_requires_review_before_bank_payment(self):
        body={'items':[{'sku':'MEM-009','q':3}],'expectedTotal':4207.5,'email':'buyer@example.com','phone':'+79990000000'}
        with patch.object(payments.time,'time',return_value=END),patch.object(payments,'_prices',return_value=PRICES),patch.object(payments,'_req') as bank:
            result=payments.handler({'body':json.dumps(body)},None)
        self.assertEqual(result['statusCode'],409)
        self.assertEqual(json.loads(result['body'])['total'],4950)
        bank.assert_not_called()

if __name__=='__main__': unittest.main()
