import json
import unittest
from unittest.mock import patch, MagicMock
from test_holiday_sale import payments, PRICES

OP = '00000000-0000-4000-8000-000000000001'
ORDER = {'operationId': OP, 'email':'buyer@example.com', 'phone':'+79990000000',
         'delivery':{'name':'Покупатель','city':'Москва','point':'ПВЗ','service':'ozon'},
         'lines':'Серьги MEM-009 × 3', 'created':1798200000}
BANK = {'status':'APPROVED','purpose':'Заказ TEST с сайта MEMORIA: MEM-009 x3','amount':4335}

class Notifications(unittest.TestCase):
    def test_flags_after_message_literal_are_read(self):
        from email.mime.text import MIMEText
        raw=MIMEText(json.dumps(ORDER),'plain','utf-8').as_bytes()
        conn=MagicMock()
        conn.uid.side_effect=[('OK',[b'42']),('OK',[(b'1 (UID 42 BODY[] {123}',raw),b' FLAGS (\\Seen MemoriaSent_mail))'])]
        uid,record,flags=payments._record(conn,OP)
        self.assertIn(b'MemoriaSent_mail',flags)
        self.assertEqual(uid,b'42')

    def test_imap_keywords_are_case_insensitive(self):
        flags={b'MEMORIASENT_MAIL',b'memoriasent_client',b'MemoriaSent_Sheet'}
        with patch.object(payments,'_mail') as mail,patch.object(payments,'_sheet') as sheet,patch.object(payments,'_mark'):
            result=payments._send_notification(ORDER,BANK,MagicMock(),b'42',flags)
        self.assertTrue(result['complete'])
        mail.assert_not_called()
        sheet.assert_not_called()

    def test_fresh_record_is_found_before_yandex_search_indexes_it(self):
        from email.mime.text import MIMEText
        msg=MIMEText(json.dumps(ORDER),'plain','utf-8').as_bytes()
        conn=MagicMock()
        conn.uid.side_effect=[('OK',[b'']),('OK',[b'42']),
            ('OK',[(b'1 (UID 42 BODY[HEADER.FIELDS (X-Memoria-Operation)] {80}',('X-Memoria-Operation: '+OP+'\r\n\r\n').encode())]),
            ('OK',[(b'1 (UID 42 FLAGS (MemoriaSent_mail))',msg)])]
        uid,record,flags=payments._record(conn,OP)
        self.assertEqual(uid,b'42')
        self.assertEqual(record['email'],ORDER['email'])
        self.assertIn(b'MemoriaSent_mail',flags)

    def test_pending_payment_sends_nothing(self):
        with patch.object(payments,'_operation',return_value={'status':'CREATED'}), patch.object(payments,'_mail') as mail:
            self.assertFalse(payments._notify({'operationId':OP})['paid'])
        mail.assert_not_called()

    def test_saved_contacts_override_browser_data_and_retry_skips_sent_mail(self):
        flags=set()
        def mark(conn,uid,flag): flags.add(flag.encode())
        def mail(subject,text,to=None):
            if to and attempts[0]==0:
                attempts[0]+=1
                raise OSError('temporary SMTP failure')
            return 'ok'
        attempts=[0]
        with patch.object(payments,'_operation',return_value=BANK), patch.object(payments,'_mailbox',return_value=MagicMock()), patch.object(payments,'_record',side_effect=lambda *args:(b'1',ORDER,flags)), patch.object(payments,'_mark',side_effect=mark), patch.object(payments,'_mail',side_effect=mail) as send, patch.object(payments,'_sheet',return_value='ok') as sheet:
            first=payments._notify({'operationId':OP,'email':'injected@example.com'})
            self.assertTrue(first['paid'])
            self.assertFalse(first['complete'])
            second=payments._notify({'operationId':OP})
            self.assertTrue(second['complete'])
            third=payments._notify({'operationId':OP})
            self.assertTrue(third['complete'])
            self.assertIn(b'MemoriaComplete',flags)
            self.assertEqual([call.args[2] for call in send.call_args_list if len(call.args)>2],['buyer@example.com','buyer@example.com'])
            self.assertEqual(sum(len(call.args)==2 for call in send.call_args_list),1)
            sheet.assert_called_once()

    def test_timer_notifies_without_browser(self):
        from email.mime.text import MIMEText
        msg=MIMEText(json.dumps(ORDER),'plain','utf-8').as_bytes()
        conn=MagicMock()
        conn.uid.side_effect=[('OK',[b'1']),('OK',[(b'1',msg)])]
        with patch.object(payments,'_mailbox',return_value=conn),patch.object(payments.time,'time',return_value=ORDER['created']+60),patch.object(payments,'_notify',return_value={'paid':True,'complete':True}) as notify:
            result=payments.handler({'messages':[{'event_metadata':{'event_type':'yandex.cloud.events.serverless.triggers.Timer'}}]},None)
        self.assertEqual(result['checked'],1)
        notify.assert_called_once_with({'operationId':OP})
        self.assertEqual(conn.uid.call_args_list[0].args,('SEARCH',None,'UNKEYWORD','MemoriaComplete'))

    def test_http_cannot_invoke_admin_or_timer(self):
        with patch.object(payments,'_reconcile') as timer:
            result=payments.handler({'httpMethod':'POST','body':json.dumps({'admin':'recover','messages':[{}]})},None)
        self.assertEqual(result['statusCode'],400)
        timer.assert_not_called()

    def test_order_queue_failure_prevents_redirect_to_untracked_payment(self):
        body={'items':[{'sku':'MEM-009','q':1}],'email':'buyer@example.com','phone':'+79990000000'}
        with patch.object(payments,'_prices',return_value=PRICES),patch.object(payments,'_ids',return_value=('test','test')),patch.object(payments,'_req',return_value={'Data':{'paymentLink':'https://example.com','operationId':OP}}),patch.object(payments,'_queue_order',side_effect=OSError('IMAP unavailable')):
            result=payments.handler({'httpMethod':'POST','body':json.dumps(body)},None)
        self.assertEqual(result['statusCode'],502)
        self.assertNotIn('url',json.loads(result['body']))

if __name__=='__main__': unittest.main()
