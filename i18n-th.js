/* ============================================================
   FerNode — Thai / English switch
   ------------------------------------------------------------------
   Works on the static HTML as it is: no page needs data-i18n
   attributes. Every text node and the handful of translatable
   attributes are looked up in the dictionary below by their
   English source string, so the same file covers all pages and
   any markup that shop.js or the account page renders later.

   Public API (used by nav.js):
     window.FerI18n.t(key, fallback)
     window.FerI18n.lang()            -> 'th' | 'en'
     window.FerI18n.setLang('th'|'en')
     window.FerI18n.refresh()
   Fires `fernode:langchange` on document after every switch.
   ============================================================ */

(function () {
  'use strict';

  var STORAGE_KEY = 'fernode.lang';
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, PRE: 1, CODE: 1 };

  /* ------------------------------------------------------------ dictionary */

  var DICT = {
    /* --- Thai resource pack ------------------------------------- */
    'A Thai font and a Thai game': 'ฟอนต์ไทย และเกมภาษาไทย',
    'This pack adds a Thai font that stays readable at chat size and translates the whole game into Thai. FerNode SMP sends it to you when you join, or you can put it in your resourcepacks folder yourself.':
      'แพ็กนี้ใส่ฟอนต์ไทยที่อ่านชัดแม้ตัวเล็ก และแปลข้อความในเกมเป็นภาษาไทยทั้งเกม เซิร์ฟเวอร์ FerNode SMP จะส่งแพ็กให้อัตโนมัติเมื่อคุณเข้าเกม หรือจะดาวน์โหลดไปวางในโฟลเดอร์ resourcepacks เองก็ได้',
    'Kanit with stacked tone marks · Minecraft 1.21.9+ · 330 KB':
      'Kanit พร้อมวรรณยุกต์ซ้อน · Minecraft 1.21.9+ · 330 KB',
    'Download .zip': 'ดาวน์โหลด .zip',
    /* --- chrome ------------------------------------------------- */
    'Shop': 'ร้านค้า',
    'Cart': 'ตะกร้า',
    'Home': 'หน้าแรก',
    'All': 'ทั้งหมด',
    'Copy': 'คัดลอก',
    'Free': 'ฟรี',
    'About': 'เกี่ยวกับ',
    'Email': 'อีเมล',
    'Items': 'รายการ',
    'Total': 'รวม',
    'Legal': 'กฎหมาย',
    'Files': 'ไฟล์',
    'Trial': 'ทดลองใช้',
    'Footer': 'ส่วนท้ายเว็บ',
    'Guides': 'คู่มือ',
    'Search': 'ค้นหา',
    'Credit': 'เครดิต',
    'Orders': 'คำสั่งซื้อ',
    'ONLINE': 'ออนไลน์',
    '/month': '/เดือน',
    'Plugins': 'ปลั๊กอิน',
    'Sign in': 'เข้าสู่ระบบ',
    'Account': 'บัญชี',
    'Privacy': 'ความเป็นส่วนตัว',
    'Support': 'ช่วยเหลือ',
    'Payment': 'การชำระเงิน',
    'Summary': 'สรุป',
    'Utility': 'เครื่องมือ',
    'One job': 'ทำงานเดียว',
    'Backups': 'แบ็กอัป',
    'plugins': 'ปลั๊กอิน',
    'Contact': 'ติดต่อ',
    'Feature': 'ฟีเจอร์',
    'Console': 'คอนโซล',
    'Players': 'ผู้เล่น',
    'Message': 'ข้อความ',
    'Product': 'สินค้า',
    'Refunds': 'การคืนเงิน',
    'Updates': 'อัปเดต',
    'Licences': 'ไลเซนส์',
    'Shop all': 'ดูทั้งหมด',
    'Password': 'รหัสผ่าน',
    'Sign out': 'ออกจากระบบ',
    'Delivery': 'การส่งมอบ',
    'Gameplay': 'เกมเพลย์',
    'Building': 'การสร้าง',
    'Overview': 'ภาพรวม',
    'Included': 'รวมอยู่ด้วย',
    'Priority': 'เร่งด่วน',
    'Business': 'ธุรกิจ',
    'Featured': 'แนะนำ',
    'Name A–Z': 'ชื่อ A–Z',
    'Pro page': 'หน้า Pro',
    'Order id': 'รหัสคำสั่งซื้อ',
    'Open menu': 'เปิดเมนู',
    'Close menu': 'ปิดเมนู',
    'BUILT FOR': 'รองรับ',
    'Set it up': 'วิธีตั้งค่า',
    'Questions,': 'คำถาม',
    'answered.': 'พร้อมคำตอบ',
    'Downloads': 'ดาวน์โหลด',
    'Order Pro': 'สั่งซื้อ Pro',
    'Unlimited': 'ไม่จำกัด',
    'Read logs': 'อ่านบันทึก',
    'Diagnosis': 'วินิจฉัย',
    'Community': 'คอมมูนิตี้',
    'Join the Discord': 'เข้าร่วม Discord',
    'Join the FerNode Discord': 'เข้าร่วม Discord ของ FerNode',
    'or open an issue': 'หรือแจ้งปัญหาบน GitHub',
    '2 servers': '2 เซิร์ฟเวอร์',
    '5 servers': '5 เซิร์ฟเวอร์',
    '15 servers': '15 เซิร์ฟเวอร์',
    'main page': 'หน้าหลัก',
    'Breadcrumb': 'เส้นทางนำทาง',
    'Start here': 'เริ่มที่นี่',
    'Your cart.': 'ตะกร้าของคุณ',
    'COMPATIBLE': 'รองรับ',
    'View lists': 'ดูรายการ',
    '03 / Order': '03 / คำสั่งซื้อ',
    '2 licence plans': '2 แพลนไลเซนส์',
    'Looks like': 'ดูเหมือนว่า',
    'Track order': 'ติดตามคำสั่งซื้อ',
    'Copy number': 'คัดลอกเลขบัญชี',
    'Your credit': 'เครดิตของคุณ',
    'PLUGIN / 01': 'ปลั๊กอิน / 01',
    'PLUGIN / 02': 'ปลั๊กอิน / 02',
    'PLUGIN / 03': 'ปลั๊กอิน / 03',
    'QUICK SETUP': 'ติดตั้งเร็ว',
    'per plugin.': 'ต่อปลั๊กอิน',
    '05 / Guides': '05 / คู่มือ',
    'View values': 'ดูค่าที่ใช้',
    'Auto-detect': 'ตรวจจับอัตโนมัติ',
    'Seven days.': 'เจ็ดวัน',
    'One window.': 'หน้าต่างเดียว',
    'Collections': 'คอลเลกชัน',
    '02 · Guides': '02 · คู่มือ',
    '03 · Orders': '03 · คำสั่งซื้อ',
    '02 · Cosmetics': '02 · คอสเมติก',
    '03 · Guides': '03 · คู่มือ',
    '04 · Orders': '04 · คำสั่งซื้อ',
    'SMP cosmetics': 'คอสเมติก SMP',
    'Hats, trails, auras · in-game': 'หมวก, เส้นทาง, ออร่า · ในเกม',
    'Cosmetics for the SMP.': 'คอสเมติกสำหรับ SMP',
    'Bought with account credit and delivered to your Minecraft name automatically, usually within 30 seconds.': 'ซื้อด้วยเครดิตในบัญชี และส่งถึงชื่อ Minecraft ของคุณอัตโนมัติ ปกติภายใน 30 วินาที',
    'Hats are vanilla head items, trails are particles and prefixes are chat text, so every cosmetic shows on Java and Bedrock.': 'หมวกเป็นไอเทมหัวแบบวานิลลา เส้นทางเป็นอนุภาค และคำนำหน้าเป็นข้อความแชท คอสเมติกทุกชิ้นจึงแสดงบน Java และ Bedrock',
    'Read the buying guide before you pay.': ' อ่านคู่มือการซื้อก่อนชำระเงิน',
    'Try before you buy.': 'ลองก่อนซื้อ',
    'In game, run /cosmetics and right-click any item to wear it free for 30 seconds. Nothing is charged until you left-click to buy.': 'ในเกมพิมพ์ /cosmetics แล้วคลิกขวาที่ไอเท็มเพื่อลองใส่ฟรี 30 วินาที จะยังไม่มีการตัดเงินจนกว่าจะคลิกซ้ายเพื่อซื้อ',
    'Try any item free for 30 seconds with a right-click in /cosmetics.': 'ลองใส่ฟรีทุกชิ้น 30 วินาที ด้วยการคลิกขวาใน /cosmetics',
    'No warranty': 'ไม่มีการรับประกัน',
    'Claim token': 'โทเคนรับไลเซนส์',
    'FerNode home': 'หน้าแรก FerNode',
    'Pro licences': 'ไลเซนส์ Pro',
    'Free plugins': 'ปลั๊กอินฟรี',
    'Back to home': 'กลับหน้าแรก',
    'Your orders.': 'คำสั่งซื้อของคุณ',
    'Signed in as': 'เข้าสู่ระบบในชื่อ',
    'Amount (THB)': 'จำนวนเงิน (บาท)',
    'Account name': 'ชื่อบัญชี',
    'Payment slip': 'สลิปการชำระเงิน',
    'Scan and pay': 'สแกนแล้วจ่าย',
    'Small tools.': 'เครื่องมือเล็ก ๆ',
    'Download JAR': 'ดาวน์โหลด JAR',
    'Three steps.': 'สามขั้นตอน',
    'Your server.': 'เซิร์ฟเวอร์ของคุณ',
    'Worlds worth': 'โลกที่คุ้มค่า',
    'showing off.': 'ที่จะอวดได้',
    'LAUNCH PRICE': 'ราคาเปิดตัว',
    'Server types': 'ประเภทเซิร์ฟเวอร์',
    'Java runtime': 'รันไทม์ Java',
    'license key.': 'ไลเซนส์คีย์',
    'What you get': 'สิ่งที่คุณได้รับ',
    '02 · Plugins': '02 · ปลั๊กอิน',
    'Order status': 'สถานะคำสั่งซื้อ',
    'Check status': 'ตรวจสอบสถานะ',
    'No order id?': 'ไม่มีรหัสคำสั่งซื้อ?',
    'Helpful pages': 'หน้าที่เป็นประโยชน์',
    'License terms': 'ข้อกำหนดไลเซนส์',
    'Who builds it': 'ใครสร้างมันขึ้นมา',
    'Top up credit': 'เติมเครดิต',
    'Bank transfer': 'โอนผ่านธนาคาร',
    'Wallet number': 'เบอร์วอลเล็ต',
    'Drop the JAR.': 'วางไฟล์ JAR',
    'No guesswork.': 'ไม่ต้องเดา',
    'SERVER STATUS': 'สถานะเซิร์ฟเวอร์',
    'Download tool': 'ดาวน์โหลดโปรแกรม',
    'Compare plans': 'เปรียบเทียบแพ็กเกจ',
    'Send commands': 'ส่งคำสั่ง',
    'Edit and save': 'แก้ไขและบันทึก',
    'license terms': 'ข้อกำหนดไลเซนส์',
    '05 / Download': '05 / ดาวน์โหลด',
    'Pro installer': 'ตัวติดตั้ง Pro',
    'EXE installer': 'ตัวติดตั้ง EXE',
    'Open an issue': 'แจ้งปัญหา',
    'Sort products': 'เรียงสินค้า',
    'Prices in THB': 'ราคาเป็นบาท',
    'Shop licences': 'ซื้อไลเซนส์',
    'Every server.': 'ทุกเซิร์ฟเวอร์',
    'Download free': 'ดาวน์โหลดฟรี',
    '01 · Licences': '01 · ไลเซนส์',
    'The catalogue': 'แค็ตตาล็อก',
    'License scope': 'ขอบเขตไลเซนส์',
    'Track an order': 'ติดตามคำสั่งซื้อ',
    'privacy policy': 'นโยบายความเป็นส่วนตัว',
    'Create account': 'สร้างบัญชี',
    'Amount in baht': 'จำนวนเงิน (บาท)',
    'Payment method': 'วิธีชำระเงิน',
    'Account number': 'เลขบัญชี',
    'Credit history': 'ประวัติเครดิต',
    'Search plugins': 'ค้นหาปลั๊กอิน',
    'Less managing.': 'จัดการน้อยลง',
    'ZIP · portable': 'ZIP · พกพา',
    'the right way.': 'อย่างถูกวิธี',
    'Privacy policy': 'นโยบายความเป็นส่วนตัว',
    'Every feature.': 'ทุกฟีเจอร์',
    'order tracking': 'ติดตามคำสั่งซื้อ',
    'Monthly plans,': 'แพ็กเกจรายเดือน',
    'Pro questions,': 'คำถามเรื่อง Pro',
    'Official store': 'ร้านค้าอย่างเป็นทางการ',
    'Acceptable use': 'การใช้งานที่ยอมรับได้',
    'Search products': 'ค้นหาสินค้า',
    'Skip to content': 'ข้ามไปที่เนื้อหา',
    '404 / Not found': '404 / ไม่พบหน้านี้',
    'Browse the shop': 'เลือกดูสินค้า',
    'What FerNode is': 'FerNode คืออะไร',
    'Name (optional)': 'ชื่อ (ไม่บังคับ)',
    'Note (optional)': 'หมายเหตุ (ไม่บังคับ)',
    'Top-up requests': 'คำขอเติมเครดิต',
    'Buy with credit': 'ซื้อด้วยเครดิต',
    'Pay the seller.': 'จ่ายเงินให้ผู้ขาย',
    'More Minecraft.': 'Minecraft เพิ่มขึ้น',
    'Explore plugins': 'สำรวจปลั๊กอิน',
    'Small, focused,': 'เล็ก แต่ตรงจุด',
    'One clear view.': 'มุมมองเดียวที่ชัดเจน',
    'v1.4.1 (latest)': 'v1.4.1 (ล่าสุด)',
    'Download bundle': 'ดาวน์โหลดชุดรวม',
    'Server profiles': 'โปรไฟล์เซิร์ฟเวอร์',
    'Browse and open': 'เลือกและเปิด',
    'Start the trial': 'เริ่มทดลองใช้',
    'Filter products': 'กรองสินค้า',
    'PromptPay number': 'เลข PromptPay',
    'Download FerNode': 'ดาวน์โหลด FerNode',
    'Serious servers.': 'เซิร์ฟเวอร์จริงจัง',
    'and yours to run': 'และพร้อมให้คุณรัน',
    'Enter the world.': 'เข้าสู่โลก',
    '03 / Server tool': '03 / Server Tool',
    'Installer (.exe)': 'ตัวติดตั้ง (.exe)',
    'More inspiration': 'แรงบันดาลใจเพิ่มเติม',
    '01 / Free vs Pro': '01 / ฟรี vs Pro',
    'Modrinth add-ons': 'ส่วนเสริม Modrinth',
    'Order by message': 'สั่งซื้อทางข้อความ',
    'Already ordered?': 'สั่งซื้อแล้ว?',
    'Track your order': 'ติดตามคำสั่งซื้อ',
    'Standard support': 'การช่วยเหลือมาตรฐาน',
    'Priority support': 'การช่วยเหลือแบบเร่งด่วน',
    'Instant delivery': 'ส่งมอบทันที',
    'The token is the': 'โทเคนคือ',
    'FerNode Shop home': 'หน้าแรก FerNode Shop',
    'Send from the app': 'ส่งจากแอป',
    'Name on the order': 'ชื่อในคำสั่งซื้อ',
    'CLEAN ENGINEERING': 'งานวิศวกรรมที่สะอาด',
    'See what Pro adds': 'ดูว่า Pro เพิ่มอะไร',
    'Build · Overworld': 'บิลด์ · โอเวอร์เวิลด์',
    'ALL THREE PLUGINS': 'ปลั๊กอินทั้งสาม',
    '06 / Good to know': '06 / ควรรู้ไว้',
    'What this site is': 'เว็บไซต์นี้คืออะไร',
    'Third-party links': 'ลิงก์ภายนอก',
    'Run every server.': 'รันทุกเซิร์ฟเวอร์',
    'Start 7-day trial': 'เริ่มทดลอง 7 วัน',
    'Tracking an order': 'การติดตามคำสั่งซื้อ',
    'Everything in Pro': 'ทุกอย่างใน Pro',
    'Track your order.': 'ติดตามคำสั่งซื้อ',
    'Account and credit': 'บัญชีและเครดิต',
    'with the order id.': 'ด้วยรหัสคำสั่งซื้อ',
    'Items in your cart': 'รายการในตะกร้า',
    'Your cart is empty': 'ตะกร้าของคุณว่าง',
    'Filter by category': 'กรองตามหมวดหมู่',
    'Skip the busywork.': 'ข้ามงานจุกจิก',
    'A serious upgrade.': 'อัปเกรดอย่างจริงจัง',
    'How ordering works': 'ขั้นตอนการสั่งซื้อ',
    '04 / Monthly plans': '04 / แพ็กเกจรายเดือน',
    'More from the shop': 'สินค้าอื่นในร้าน',
    'Free Paper plugins': 'ปลั๊กอิน Paper ฟรี',
    'Price: low to high': 'ราคา: ต่ำไปสูง',
    'Price: high to low': 'ราคา: สูงไปต่ำ',
    'Offline activation': 'เปิดใช้งานแบบออฟไลน์',
    'Name on the licence': 'ชื่อในไลเซนส์',
    'Copy account number': 'คัดลอกเลขบัญชี',
    'Send top-up request': 'ส่งคำขอเติมเครดิต',
    'Cart — FerNode Shop': 'ตะกร้า — FerNode Shop',
    '01 / Plugin library': '01 / คลังปลั๊กอิน',
    'Server tool version': 'เวอร์ชัน Server Tool',
    'Shaders · Overworld': 'เชเดอร์ · โอเวอร์เวิลด์',
    'Google Ads Settings': 'ตั้งค่าโฆษณา Google',
    'Compare Free vs Pro': 'เปรียบเทียบฟรี vs Pro',
    'All one-click fixes': 'แก้ปัญหาทั้งหมดในคลิกเดียว',
    'Get Server Tool Pro': 'รับ Server Tool Pro',
    'when you need them.': 'เมื่อคุณต้องการ',
    'What you are buying': 'สิ่งที่คุณกำลังซื้อ',
    'What an account adds': 'บัญชีช่วยอะไรได้บ้าง',
    'Transfer with K PLUS': 'โอนด้วย K PLUS',
    'Safe process control': 'ควบคุมโปรเซสอย่างปลอดภัย',
    'Survival · Overworld': 'เซอร์ไววัล · โอเวอร์เวิลด์',
    '8 min read · Plugins': 'อ่าน 8 นาที · ปลั๊กอิน',
    '10 min read · Server': 'อ่าน 10 นาที · เซิร์ฟเวอร์',
    '9 min read · Support': 'อ่าน 9 นาที · ช่วยเหลือ',
    '1.x updates included': 'รวมอัปเดต 1.x',
    'A real free edition.': 'รุ่นฟรีของจริง',
    'Payment and delivery': 'การชำระเงินและการส่งมอบ',
    'Refunds and reissues': 'การคืนเงินและการออกไลเซนส์ใหม่',
    'includes 7-day trial': 'รวมทดลองใช้ 7 วัน',
    'Delivery and payment': 'การส่งมอบและการชำระเงิน',
    'What this page shows': 'หน้านี้แสดงอะไร',
    'troubleshooting guide': 'คู่มือแก้ปัญหา',
    'No store account yet?': 'ยังไม่มีบัญชีร้านค้า?',
    'Kasikornbank (K PLUS)': 'กสิกรไทย (K PLUS)',
    'K PLUS / Kasikornbank': 'K PLUS / กสิกรไทย',
    'Instant, in this page': 'ทันที ในหน้านี้',
    'Email for the receipt': 'อีเมลสำหรับรับใบเสร็จ',
    'DEPENDABLE BY DEFAULT': 'ไว้ใจได้ตั้งแต่ค่าเริ่มต้น',
    'Browse all ten guides': 'ดูคู่มือทั้งสิบ',
    'Server Tool Pro price': 'ราคา Server Tool Pro',
    'Install Paper plugins': 'ติดตั้งปลั๊กอิน Paper',
    '+ install Fabric mods': '+ ติดตั้งมอด Fabric',
    'Public tunnel (ngrok)': 'อุโมงค์สาธารณะ (ngrok)',
    'Install the Pro build': 'ติดตั้งรุ่น Pro',
    'Everything in Starter': 'ทุกอย่างใน Starter',
    'Start where you need.': 'เริ่มจากจุดที่คุณต้องการ',
    'Shop mobile navigation': 'เมนูร้านค้าบนมือถือ',
    'At least 10 characters': 'อย่างน้อย 10 ตัวอักษร',
    'See how ordering works': 'ดูขั้นตอนการสั่งซื้อ',
    'How keys are delivered': 'ไลเซนส์คีย์ถูกส่งอย่างไร',
    'Showing 3 of 3 plugins': 'แสดง 3 จาก 3 ปลั๊กอิน',
    'Download all 3 as .zip': 'ดาวน์โหลดทั้ง 3 เป็น .zip',
    'Multi-server dashboard': 'แดชบอร์ดหลายเซิร์ฟเวอร์',
    '7 min read · Reference': 'อ่าน 7 นาที · เอกสารอ้างอิง',
    'Changes to this policy': 'การเปลี่ยนแปลงนโยบายนี้',
    'Start 7-day free trial': 'เริ่มทดลองฟรี 7 วัน',
    'Product — FerNode Shop': 'สินค้า — FerNode Shop',
    'Official store · v1.4.1': 'ร้านค้าอย่างเป็นทางการ · v1.4.1',
    'This page went missing.': 'ไม่พบหน้านี้',
    'Support and bug reports': 'การช่วยเหลือและแจ้งบั๊ก',
    'No top-up requests yet.': 'ยังไม่มีคำขอเติมเครดิต',
    'No credit activity yet.': 'ยังไม่มีความเคลื่อนไหวของเครดิต',
    '04 / From the community': '04 / จากคอมมูนิตี้',
    'Advertising and cookies': 'โฆษณาและคุกกี้',
    'Hosting and server logs': 'โฮสติ้งและบันทึกเซิร์ฟเวอร์',
    'or open an issue on the': 'หรือแจ้งปัญหาที่',
    'Manual create / restore': 'สร้าง / กู้คืนด้วยตัวเอง',
    '02 / Try before you buy': '02 / ลองก่อนซื้อ',
    'Buy only if it earns it': 'ซื้อเมื่อมันคุ้มจริง',
    'Up to 2 server profiles': 'สูงสุด 2 โปรไฟล์เซิร์ฟเวอร์',
    'Up to 5 server profiles': 'สูงสุด 5 โปรไฟล์เซิร์ฟเวอร์',
    'Up to 15 server profiles': 'สูงสุด 15 โปรไฟล์เซิร์ฟเวอร์',
    'Three JARs · no account': 'สามไฟล์ JAR · ไม่ต้องมีบัญชี',
    'Everything in the shop.': 'ทุกอย่างในร้านค้า',
    'Page not found — FerNode': 'ไม่พบหน้า — FerNode',
    'Install a FerNode plugin': 'ติดตั้งปลั๊กอิน FerNode',
    'Continue to card payment': 'ไปที่การชำระด้วยบัตร',
    'Minecraft server version': 'เวอร์ชันเซิร์ฟเวอร์ Minecraft',
    'Clear search and filters': 'ล้างคำค้นและตัวกรอง',
    'Privacy Policy — FerNode': 'นโยบายความเป็นส่วนตัว — FerNode',
    'Children’s privacy': 'ความเป็นส่วนตัวของเด็ก',
    'Whitelist, OP, ban, kick': 'ไวต์ลิสต์, OP, แบน, เตะ',
    'Auto-install Temurin JDK': 'ติดตั้ง Temurin JDK อัตโนมัติ',
    'Portable (.zip) · 154 MB': 'พกพา (.zip) · 154 MB',
    'Instant digital delivery': 'ส่งมอบดิจิทัลทันที',
    'Order id + private token': 'รหัสคำสั่งซื้อ + โทเคนส่วนตัว',
    'How the project is funded': 'โครงการนี้มีรายได้จากไหน',
    'Filter the plugin library': 'กรองคลังปลั๊กอิน',
    '12 min read · Maintenance': 'อ่าน 12 นาที · การบำรุงรักษา',
    'FerNode GitHub repository': 'รีโป GitHub ของ FerNode',
    '+ Purpur, Fabric, Bedrock': '+ Purpur, Fabric, Bedrock',
    'One window. Every server.': 'หน้าต่างเดียว ทุกเซิร์ฟเวอร์',
    'FerKunGsXD YouTube channel': 'ช่อง YouTube ของ FerKunGsXD',
    'Accounts are not open yet.': 'ยังไม่เปิดรับสมัครบัญชี',
    'One bundle. Three plugins.': 'ชุดเดียว สามปลั๊กอิน',
    'Paper vs Spigot vs Vanilla': 'Paper vs Spigot vs Vanilla',
    'How do I install a plugin?': 'ติดตั้งปลั๊กอินอย่างไร?',
    'Every Pro feature unlocked': 'ปลดล็อกทุกฟีเจอร์ Pro',
    'Monthly tiers are planned.': 'แพ็กเกจรายเดือนอยู่ในแผน',
    'Auto-restart after a crash': 'รีสตาร์ทอัตโนมัติเมื่อแครช',
    'Download Pro for the trial': 'ดาวน์โหลด Pro เพื่อทดลอง',
    'Do Pro updates cost extra?': 'อัปเดต Pro มีค่าใช้จ่ายเพิ่มไหม?',
    'Offline licence activation': 'เปิดใช้งานไลเซนส์แบบออฟไลน์',
    '02 / Built for real servers': '02 / สร้างมาเพื่อเซิร์ฟเวอร์จริง',
    'Real CPU and memory metrics': 'ค่าซีพียูและหน่วยความจำจริง',
    'After payment you receive a': 'หลังชำระเงินคุณจะได้รับ',
    'Scheduled automatic backups': 'แบ็กอัปอัตโนมัติตามกำหนด',
    'That product does not exist': 'ไม่พบสินค้านี้',
    'Sign in or create an account': 'เข้าสู่ระบบหรือสร้างบัญชี',
    'No plugins match that search': 'ไม่พบปลั๊กอินที่ตรงกับคำค้น',
    'Backups and Modrinth add-ons': 'แบ็กอัปและส่วนเสริม Modrinth',
    'Still curious? Open an issue': 'ยังสงสัยอยู่? แจ้งปัญหาได้',
    'Does FerNode run on Windows?': 'FerNode ใช้บน Windows ได้ไหม?',
    'Edit, create, rename, delete': 'แก้ไข สร้าง เปลี่ยนชื่อ ลบ',
    'Java, memory, EULA and ports.': 'Java, หน่วยความจำ, EULA และพอร์ต',
    'SERVER TOOL PRO · 7-DAY TRIAL': 'SERVER TOOL PRO · ทดลอง 7 วัน',
    '10 min read · Server software': 'อ่าน 10 นาที · ซอฟต์แวร์เซิร์ฟเวอร์',
    'Last updated: 2 November 2026': 'อัปเดตล่าสุด: 2 พฤศจิกายน 2026',
    '+ Scheduled automatic backups': '+ แบ็กอัปอัตโนมัติตามกำหนด',
    'Already downloaded the trial?': 'ดาวน์โหลดตัวทดลองแล้ว?',
    'One-click Fabric mod installs': 'ติดตั้งมอด Fabric ในคลิกเดียว',
    'Server Tool Pro license terms': 'ข้อกำหนดไลเซนส์ Server Tool Pro',
    'Last updated: 8 November 2026': 'อัปเดตล่าสุด: 8 พฤศจิกายน 2026',
    'Plan, amount and payment date': 'แพ็กเกจ จำนวนเงิน และวันชำระ',
    'Set up your first Paper server': 'ตั้งเซิร์ฟเวอร์ Paper ตัวแรก',
    'Scan with any Thai banking app': 'สแกนด้วยแอปธนาคารไทยได้ทุกแอป',
    'Unlimited servers and profiles': 'เซิร์ฟเวอร์และโปรไฟล์ไม่จำกัด',
    'Offline activation, no account': 'เปิดใช้งานออฟไลน์ ไม่ต้องมีบัญชี',
    'Activation works fully offline': 'เปิดใช้งานได้แบบออฟไลน์เต็มรูปแบบ',
    'No subscription and no renewal': 'ไม่มีการสมัครสมาชิก ไม่ต่ออายุ',
    'Servers, plugins, licence help': 'เซิร์ฟเวอร์ ปลั๊กอิน และเรื่องไลเซนส์',
    'No products match that search.': 'ไม่พบสินค้าที่ตรงกับคำค้น',
    'Paste the token from your link': 'วางโทเคนจากลิงก์ที่คุณได้รับ',
    'Anything the seller should know': 'เรื่องที่อยากบอกผู้ขาย',
    'Information we collect directly': 'ข้อมูลที่เราเก็บโดยตรง',
    'Discord crash and memory alerts': 'แจ้งเตือนแครชและหน่วยความจำทาง Discord',
    'look the order up with its token': 'ค้นหาคำสั่งซื้อด้วยโทเคน',
    'Download the Pro edition, choose': 'ดาวน์โหลดรุ่น Pro แล้วเลือก',
    'Planned · not on sale yet': 'อยู่ในแผน · ยังไม่เปิดขาย',
    'Your account and orders | FerNode': 'บัญชีและคำสั่งซื้อของคุณ | FerNode',
    'Backups and safe version upgrades': 'แบ็กอัปและอัปเกรดเวอร์ชันอย่างปลอดภัย',
    'Console commands and file editing': 'คำสั่งคอนโซลและการแก้ไขไฟล์',
    'One-time key · offline activation': 'คีย์ครั้งเดียว · เปิดใช้งานออฟไลน์',
    'PromptPay QR code for 061-080-9002': 'คิวอาร์ PromptPay สำหรับ 061-080-9002',
    'Send with the TrueMoney Wallet app': 'ส่งด้วยแอป TrueMoney Wallet',
    'Server app + plugins by FerKunGsXD': 'แอปเซิร์ฟเวอร์ + ปลั๊กอิน โดย FerKunGsXD',
    'Google’s Privacy & Terms': 'ความเป็นส่วนตัวและข้อกำหนดของ Google',
    'One-time purchase · launch pricing': 'จ่ายครั้งเดียว · ราคาเปิดตัว',
    '[12:42:11] Loaded 3 FerNode plugins': '[12:42:11] โหลดปลั๊กอิน FerNode 3 ตัวแล้ว',
    'Dashboard, live CPU/RAM, start/stop': 'แดชบอร์ด ซีพียู/แรมสด เริ่ม/หยุด',
    'Scheduled backups for every profile': 'แบ็กอัปตามกำหนดสำหรับทุกโปรไฟล์',
    'Voxel stone castle on a hill at dusk': 'ปราสาทหิน voxel บนเนินเขาในยามเย็น',
    'About FerNode — who builds it and why': 'เกี่ยวกับ FerNode — ใครสร้างและเพราะอะไร',
    '[12:42:14] Done (3.804s)! Type "help"': '[12:42:14] เสร็จแล้ว (3.804s)! พิมพ์ "help"',
    'Fix the problems that actually happen': 'แก้ปัญหาที่เกิดขึ้นจริง',
    'Do I need FerNode to use the plugins?': 'ต้องใช้ FerNode ไหมจึงจะใช้ปลั๊กอินได้?',
    'One-time payment. Not a subscription.': 'จ่ายครั้งเดียว ไม่ใช่การสมัครสมาชิก',
    'License valid for Server Tool Pro 1.x': 'ไลเซนส์ใช้ได้กับ Server Tool Pro 1.x',
    'Keep your existing servers and worlds': 'เซิร์ฟเวอร์และโลกเดิมยังใช้ได้',
    'Read this before planning a purchase.': 'อ่านก่อนตัดสินใจซื้อ',
    'The safe install and rollback process.': 'ขั้นตอนติดตั้งและย้อนกลับที่ปลอดภัย',
    'Can I use one key on more than one PC?': 'ใช้คีย์เดียวหลายเครื่องได้ไหม?',
    'Online order tracking is not open yet.': 'ยังไม่เปิดให้ติดตามคำสั่งซื้อออนไลน์',
    'A fresh link to claim your license key': 'ลิงก์ใหม่สำหรับรับไลเซนส์คีย์',
    'Not affiliated with Mojang or Microsoft': 'ไม่มีความเกี่ยวข้องกับ Mojang หรือ Microsoft',
    '[12:42:08] Starting Minecraft server...': '[12:42:08] กำลังเริ่มเซิร์ฟเวอร์ Minecraft...',
    'What happens when the 7-day trial ends?': 'เมื่อทดลอง 7 วันหมดจะเกิดอะไรขึ้น?',
    'Can Free and Pro be installed together?': 'ติดตั้งรุ่นฟรีและ Pro พร้อมกันได้ไหม?',
    'Server Tool Pro license terms — FerNode': 'ข้อกำหนดไลเซนส์ Server Tool Pro — FerNode',
    'Track a Server Tool Pro order | FerNode': 'ติดตามคำสั่งซื้อ Server Tool Pro | FerNode',
    'Run your first Paper server with FerNode': 'รันเซิร์ฟเวอร์ Paper ตัวแรกด้วย FerNode',
    'Sharp tools for better Minecraft servers.': 'เครื่องมือคม ๆ เพื่อเซิร์ฟเวอร์ Minecraft ที่ดีขึ้น',
    'Plugin settings, commands and permissions': 'การตั้งค่า คำสั่ง และสิทธิ์ของปลั๊กอิน',
    'Can I buy monthly instead of paying once?': 'ซื้อรายเดือนแทนจ่ายครั้งเดียวได้ไหม?',
    '@FerKunGsXD · server tool licences': '@FerKunGsXD · ไลเซนส์ Server Tool',
    'FerNode — Minecraft server app and plugins': 'FerNode — แอปและปลั๊กอินเซิร์ฟเวอร์ Minecraft',
    'A small project for people who run servers.': 'โปรเจกต์เล็ก ๆ สำหรับคนที่ดูแลเซิร์ฟเวอร์',
    'Bedrock servers and Discord alerts with Pro': 'เซิร์ฟเวอร์ Bedrock และแจ้งเตือน Discord ใน Pro',
    'covers the problems that come up most often.': 'ครอบคลุมปัญหาที่พบบ่อยที่สุด',
    'Does activation need an internet connection?': 'การเปิดใช้งานต้องใช้อินเทอร์เน็ตไหม?',
    'Install a plugin without breaking your server': 'ติดตั้งปลั๊กอินโดยไม่ทำให้เซิร์ฟเวอร์พัง',
    'The tier most single-server owners would pick.': 'แพ็กเกจที่คนมีเซิร์ฟเวอร์เดียวส่วนใหญ่เลือก',
    'Shop — Pro licences & SMP cosmetics | FerNode': 'ร้านค้า — ไลเซนส์ Pro และคอสเมติก SMP | FerNode',
    '. It is included in your confirmation message.': ' ซึ่งอยู่ในข้อความยืนยันที่คุณได้รับ',
    'The site does not sell personal information. The': 'เว็บไซต์ไม่ขายข้อมูลส่วนบุคคล ',
    'Order history for purchases made while signed in': 'ประวัติการสั่งซื้อที่ทำขณะเข้าสู่ระบบ',
    'Archived versions are listed for reference only.': 'เวอร์ชันเก่าที่เก็บไว้ใช้ดูประกอบเท่านั้น',
    'Which Minecraft versions do the plugins support?': 'ปลั๊กอินรองรับ Minecraft เวอร์ชันไหนบ้าง?',
    'For networks and people running several servers.': 'สำหรับเครือข่ายและคนที่รันหลายเซิร์ฟเวอร์',
    'Check the name shown in K PLUS before confirming.': 'ตรวจชื่อที่แสดงใน K PLUS ก่อนกดยืนยัน',
    'Try everything free for 7 days. No card required.': 'ลองใช้ทุกฟีเจอร์ฟรี 7 วัน ไม่ต้องใช้บัตร',
    'For a bug in the app or a plugin, open an issue on': 'หากพบบั๊กในแอปหรือปลั๊กอิน แจ้งได้ที่',
    'Questions about this policy? Reach out through the': 'มีคำถามเกี่ยวกับนโยบายนี้? ติดต่อผ่าน',
    'Order status: pending, paid, cancelled or refunded': 'สถานะ: รอชำระ, ชำระแล้ว, ยกเลิก หรือคืนเงิน',
    'FREE DOWNLOAD · WINDOWS 10/11 · NO ACCOUNT REQUIRED': 'ดาวน์โหลดฟรี · WINDOWS 10/11 · ไม่ต้องมีบัญชี',
    'Check the name shown in TrueMoney before confirming.': 'ตรวจชื่อที่แสดงใน TrueMoney ก่อนกดยืนยัน',
    'Portable build. Extract the folder, then run the app.': 'รุ่นพกพา แตกไฟล์แล้วเปิดโปรแกรมได้เลย',
    '. You can opt out of personalised advertising through': ' และคุณสามารถปิดโฆษณาเฉพาะบุคคลได้ที่',
    'WINDOWS 10/11 · OFFLINE LICENSE · NO ACCOUNT REQUIRED': 'WINDOWS 10/11 · ไลเซนส์ออฟไลน์ · ไม่ต้องมีบัญชี',
    'Questions about a license or these terms? Message the': 'มีคำถามเรื่องไลเซนส์หรือข้อกำหนด? ส่งข้อความถึง',
    'A fresh claim link without digging through old messages': 'ลิงก์รับไลเซนส์ใหม่ ไม่ต้องย้อนหาข้อความเก่า',
    'Check the name shown in the app matches before sending.': 'ตรวจชื่อในแอปให้ตรงก่อนกดส่ง',
    'Unlimited servers. Console commands. Hands-off backups.': 'เซิร์ฟเวอร์ไม่จำกัด คำสั่งคอนโซล แบ็กอัปอัตโนมัติ',
    'AutoRefill demo: refilling the item in the player\'s hand': 'เดโม AutoRefill: เติมไอเท็มในมือผู้เล่น',
    'Renews monthly. Cancel any time before the next renewal.': 'ต่ออายุรายเดือน ยกเลิกได้ก่อนรอบถัดไป',
    'The same offline licence — the app never needs an account': 'ไลเซนส์ออฟไลน์แบบเดียวกัน แอปไม่ต้องมีบัญชี',
    'Check the name shown in K PLUS matches before confirming.': 'ตรวจชื่อใน K PLUS ให้ตรงก่อนกดยืนยัน',
    'Voxel sunset over green Minecraft plains with blocky trees': 'พระอาทิตย์ตกแบบ voxel เหนือทุ่งสีเขียวของ Minecraft',
    'Voxel Minecraft village with lit windows under a night sky': 'หมู่บ้าน Minecraft แบบ voxel ไฟสว่างใต้ท้องฟ้ายามค่ำ',
    /* --- long copy ---------------------------------------------- */
    'part of the link you received. It is not your license key.': 'ที่เป็นส่วนหนึ่งของลิงก์ที่คุณได้รับ ไม่ใช่ตัวไลเซนส์คีย์',
    'with the order id and token from your confirmation message.': 'พร้อมรหัสคำสั่งซื้อและโทเคนจากข้อความยืนยันของคุณ',
    'Use at least 10 characters. A password manager works well here.': 'ใช้อย่างน้อย 10 ตัวอักษร และควรใช้โปรแกรมจัดการรหัสผ่าน',
    'No orders yet. Orders appear here when you buy while signed in.': 'ยังไม่มีคำสั่งซื้อ คำสั่งซื้อจะแสดงที่นี่เมื่อคุณซื้อขณะเข้าสู่ระบบ',
    'Built for Paper, Spigot, Bedrock, Windows, Java 17 and Modrinth': 'สร้างมาเพื่อ Paper, Spigot, Bedrock, Windows, Java 17 และ Modrinth',
    'It installs beside the free edition and keeps its own profiles.': 'ติดตั้งคู่กับรุ่นฟรีได้ และมีโปรไฟล์แยกของตัวเอง',
    'The link may be mistyped, or the item was removed from the shop.': 'ลิงก์อาจพิมพ์ผิด หรือสินค้าถูกนำออกจากร้านแล้ว',
    'Monthly plans cannot be paid with credit yet — they renew by card.': 'ยังชำระแพ็กเกจรายเดือนด้วยเครดิตไม่ได้ เพราะต่ออายุด้วยบัตร',
    'One click on the activation screen. No email, no card, no sign-up.': 'คลิกเดียวบนหน้าจอเปิดใช้งาน ไม่ต้องใช้อีเมล บัตร หรือสมัครสมาชิก',
    'Payment questions, refunds or a key that will not activate? Open an': 'มีคำถามเรื่องการชำระเงิน คืนเงิน หรือคีย์เปิดใช้งานไม่ได้? แจ้ง',
    'UltraTreeFeller demo: felling a tree with one SHIFT-activated swing': 'เดโม UltraTreeFeller: โค่นต้นไม้ทั้งต้นด้วยการกด SHIFT หนึ่งครั้ง',
    'GitHub repository. Video demos and project updates are posted on the': 'รีโป GitHub วิดีโอเดโมและข่าวความคืบหน้าอยู่บน',
    'FerKunG Stacker demo: nearby dropped items grouped into clean stacks': 'เดโม FerKunG Stacker: ไอเท็มที่ตกอยู่ใกล้กันถูกรวมเป็นกองเรียบร้อย',
    'Built for Paper, Purpur, Fabric, Bedrock, Windows, Java and Modrinth': 'สร้างมาเพื่อ Paper, Purpur, Fabric, Bedrock, Windows, Java และ Modrinth',
    'We reply with the payment details and confirm the ฿289 launch total.': 'เราจะตอบกลับพร้อมรายละเอียดการชำระเงินและยืนยันยอดเปิดตัว ฿289',
    'Paste it into Settings → License. Activation is offline and instant.': 'วางใน Settings → License การเปิดใช้งานทำแบบออฟไลน์และทันที',
    'JPG, PNG, WebP or PDF, up to 5 MB. Only the seller can open the slip.': 'JPG, PNG, WebP หรือ PDF ไม่เกิน 5 MB มีเพียงผู้ขายที่เปิดสลิปได้',
    'AutoRefill, FerKunG Stacker and UltraTreeFeller — plus install notes.': 'AutoRefill, FerKunG Stacker และ UltraTreeFeller พร้อมวิธีติดตั้ง',
    'with your server version, Java version and the first relevant error from': 'พร้อมเวอร์ชันเซิร์ฟเวอร์ เวอร์ชัน Java และข้อความ error แรกจาก',
    'Try a different word, another Minecraft version, or show every category.': 'ลองคำอื่น เวอร์ชัน Minecraft อื่น หรือแสดงทุกหมวดหมู่',
    'Send a message with the email address that should appear on the license.': 'ส่งข้อความพร้อมอีเมลที่ต้องการให้แสดงบนไลเซนส์',
    ', and you can opt out of some third-party vendors’ use of cookies at': ' และคุณสามารถปิดการใช้คุกกี้ของผู้ให้บริการภายนอกบางรายได้ที่',
    'Server Tool Pro — unlimited Minecraft servers, one-time purchase | FerNode': 'Server Tool Pro — เซิร์ฟเวอร์ Minecraft ไม่จำกัด จ่ายครั้งเดียว | FerNode',
    '© 2026 FerNode by FerKunGsXD. Not affiliated with Mojang or Microsoft.': '© 2026 FerNode โดย FerKunGsXD ไม่เกี่ยวข้องกับ Mojang หรือ Microsoft',
    'Order a key, paste it into the app, and the same install becomes permanent.': 'ซื้อคีย์ วางในแอป แล้วการติดตั้งเดิมจะกลายเป็นถาวรทันที',
    'The QR is static, so enter the amount in your banking app before confirming.': 'คิวอาร์นี้เป็นแบบคงที่ ต้องกรอกจำนวนเงินในแอปธนาคารก่อนยืนยัน',
    'You can learn how Google uses information from sites that use its services at': 'ดูวิธีที่ Google ใช้ข้อมูลจากเว็บที่ใช้บริการของ Google ได้ที่',
    'Windows 10/11 x64 · 117 MB installer · unsigned build, so SmartScreen may warn.': 'Windows 10/11 x64 · ตัวติดตั้ง 117 MB · ไม่ได้ลงนาม SmartScreen อาจเตือน',
    'may change for future customers; it does not change the price you already agreed to.': 'อาจเปลี่ยนสำหรับลูกค้าใหม่ แต่ไม่กระทบราคาที่คุณตกลงไว้แล้ว',
    'Java, memory, EULA, ports, backups and the checks to run before you invite anyone in.': 'Java หน่วยความจำ EULA พอร์ต แบ็กอัป และสิ่งที่ต้องเช็กก่อนเปิดให้คนอื่นเข้า',
    'FerNode is developed by FerKunGsXD. Releases, source code and issue tracking live on the': 'FerNode พัฒนาโดย FerKunGsXD รุ่นที่ออกแล้ว ซอร์สโค้ด และการแจ้งปัญหาอยู่ที่',
    'What to copy, how to test a restore, and a step-by-step upgrade with a working rollback.': 'ต้องคัดลอกอะไร ทดสอบกู้คืนอย่างไร และอัปเกรดทีละขั้นพร้อมวิธีย้อนกลับ',
    'Add the Server Tool Pro licence from the shop, or download a free plugin without an account.': 'เพิ่มไลเซนส์ Server Tool Pro จากร้านค้า หรือดาวน์โหลดปลั๊กอินฟรีโดยไม่ต้องมีบัญชี',
    'folder, then start the server. If it does not appear, check the console for a version error.': 'แล้วเริ่มเซิร์ฟเวอร์ ถ้าไม่ขึ้น ให้ดูคอนโซลว่าเป็น error เรื่องเวอร์ชันหรือไม่',
    'What each server software is, why Paper is faster and how to switch without breaking plugins.': 'ซอฟต์แวร์แต่ละตัวคืออะไร ทำไม Paper เร็วกว่า และเปลี่ยนอย่างไรโดยไม่ทำให้ปลั๊กอินพัง',
    'Install the Pro build to start the trial or activate a key. The free edition is available on the': 'ติดตั้งรุ่น Pro เพื่อเริ่มทดลองหรือเปิดใช้คีย์ รุ่นฟรีดาวน์โหลดได้ที่',
    'Keep using the same installation. Activating a key does not reinstall the app or move your servers.': 'ใช้การติดตั้งเดิมต่อได้ การเปิดใช้คีย์ไม่ต้องติดตั้งใหม่และไม่ย้ายเซิร์ฟเวอร์',
    ', to see whether the order is pending, paid, cancelled or refunded and to fetch a fresh claim link.': ' เพื่อดูว่าคำสั่งซื้อรอชำระ ชำระแล้ว ยกเลิก หรือคืนเงิน และขอลิงก์รับไลเซนส์ใหม่',
    'A little inspiration for your next world. Open a card to explore more Minecraft builds on Pinterest.': 'แรงบันดาลใจเล็ก ๆ สำหรับโลกถัดไปของคุณ กดการ์ดเพื่อดูบิลด์ Minecraft เพิ่มบน Pinterest',
    'explains what the hosting provider and Google may collect, and how to control personalised advertising.': 'อธิบายว่าโฮสติ้งและ Google อาจเก็บอะไรบ้าง และจะควบคุมโฆษณาเฉพาะบุคคลอย่างไร',
    'Plugin not loading, version errors, lag from large trees, items that will not stack and failed connections.': 'ปลั๊กอินไม่โหลด error เรื่องเวอร์ชัน แล็กจากต้นไม้ใหญ่ ไอเท็มซ้อนไม่ติด และการเชื่อมต่อล้มเหลว',
    'Stop the server, back up the world, remove old JARs and confirm the plugin loaded. Includes a rollback path.': 'หยุดเซิร์ฟเวอร์ สำรองโลก ลบ JAR เก่า และยืนยันว่าปลั๊กอินโหลดแล้ว พร้อมวิธีถอยกลับ',
    'Every config key for UltraTreeFeller, AutoRefill and FerKunG Stacker, plus the commands and permission nodes.': 'ทุกคีย์ตั้งค่าของ UltraTreeFeller, AutoRefill และ FerKunG Stacker พร้อมคำสั่งและสิทธิ์',
    'The link may be old, or the page may have moved. The shop, the guides and the download page are all still here.': 'ลิงก์อาจเก่า หรือหน้านี้ถูกย้ายไปแล้ว ร้านค้า คู่มือ และหน้าดาวน์โหลดยังอยู่ครบ',
    'Stop the server, make a backup, and delete any older copy of the same plugin. Drop the new JAR into the server\'s': 'หยุดเซิร์ฟเวอร์ สำรองข้อมูล ลบปลั๊กอินตัวเดิมรุ่นเก่า แล้ววาง JAR ใหม่ในโฟลเดอร์',
    'One licence per order. The monthly plan stays off sale until a real recurring price exists on the payment service.': 'หนึ่งไลเซนส์ต่อหนึ่งคำสั่งซื้อ แพ็กเกจรายเดือนยังไม่ขายจนกว่าจะมีราคาต่ออายุจริงในระบบชำระเงิน',
    'This page never displays the licence key itself. Paste the key into Server Tool Pro once and it stays valid offline.': 'หน้านี้ไม่แสดงตัวไลเซนส์คีย์โดยตรง วางคีย์ใน Server Tool Pro ครั้งเดียวแล้วใช้ได้ออฟไลน์ตลอดไป',
    'Fell entire trees with one SHIFT-activated swing, with a cooldown, progress display and protection for nearby trees.': 'โค่นทั้งต้นด้วยการกด SHIFT หนึ่งครั้ง มีคูลดาวน์ แถบความคืบหน้า และป้องกันต้นไม้ข้างเคียง',
    'Refill the item in your hand after use, block breaks and tool breakage — with ignored items respected for custom gear.': 'เติมไอเท็มในมือให้อัตโนมัติเมื่อใช้จนหมด เมื่อขุดบล็อก หรือเครื่องมือพัง โดยยกเว้นไอเท็มที่กำหนดไว้',
    'Everything here is digital: a licence key in your browser, a cosmetic for the SMP, a guide for the app, or an order to track.': 'ทุกอย่างที่นี่เป็นดิจิทัล: คีย์ไลเซนส์ในเบราว์เซอร์ คอสเมติกสำหรับ SMP คู่มือสำหรับแอป หรือคำสั่งซื้อที่ติดตามได้',
    'Use your credit for one-time licences. Credit is not a cash balance and cannot be withdrawn or moved to another account.': 'ใช้เครดิตซื้อไลเซนส์แบบจ่ายครั้งเดียว เครดิตไม่ใช่เงินสด ถอนออกหรือโอนไปบัญชีอื่นไม่ได้',
    'Group nearby drops into clean stacks with a visible count, while custom stacks fill every free inventory slot on pickup.': 'รวมไอเท็มที่ตกอยู่ใกล้กันเป็นกองพร้อมตัวเลข และกองที่กำหนดเองจะเติมช่องว่างในกระเป๋าเมื่อเก็บของ',
    'Sensible defaults, clear commands and builds you can inspect. Back up your server, add a plugin, and get back to playing.': 'ค่าเริ่มต้นที่สมเหตุสมผล คำสั่งชัดเจน และบิลด์ที่ตรวจสอบได้ สำรองเซิร์ฟเวอร์ เพิ่มปลั๊กอิน แล้วกลับไปเล่นต่อ',
    'Orders paid with credit are fulfilled exactly like card orders. The credit entry appears here and in the seller\'s audit log.': 'คำสั่งซื้อที่จ่ายด้วยเครดิตได้ผลเหมือนจ่ายด้วยบัตร รายการเครดิตจะแสดงที่นี่และในบันทึกของผู้ขาย',
    'Create a server, watch real CPU and memory usage, take backups and install Modrinth add-ons from one focused desktop window.': 'สร้างเซิร์ฟเวอร์ ดูการใช้งานซีพียูและแรมจริง สำรองข้อมูล และติดตั้งส่วนเสริม Modrinth ได้จากหน้าต่างเดียว',
    'Compatibility depends on your server platform and Minecraft version. Back up your server before adding or replacing any plugin.': 'ความเข้ากันได้ขึ้นกับแพลตฟอร์มเซิร์ฟเวอร์และเวอร์ชัน Minecraft สำรองข้อมูลก่อนเพิ่มหรือเปลี่ยนปลั๊กอินทุกครั้ง',
    'No dashboard you have to learn. No plugins that fight each other. Just the pieces you need to get a world online and keep it there.': 'ไม่มีแดชบอร์ดให้ต้องมานั่งเรียน ไม่มีปลั๊กอินที่ตีกันเอง มีแค่สิ่งที่ต้องใช้เพื่อเปิดโลกและดูแลให้มันออนไลน์',
    'One licence per order. Credit is added by the seller after a transfer is confirmed; it is not a cash balance and cannot be withdrawn.': 'หนึ่งไลเซนส์ต่อคำสั่งซื้อ ผู้ขายจะเพิ่มเครดิตหลังยืนยันการโอน เครดิตไม่ใช่เงินสดและถอนไม่ได้',
    'Keep the confirmation message: it carries your order id and a private link. Open that link again, or paste the order id and token into': 'เก็บข้อความยืนยันไว้ เพราะมีรหัสคำสั่งซื้อและลิงก์ส่วนตัว เปิดลิงก์นั้นอีกครั้ง หรือวางรหัสคำสั่งซื้อและโทเคนใน',
    'Focused plugins that do one job well. Sensible defaults, clear commands and no hidden dependencies — install the JAR and get back to playing.': 'ปลั๊กอินที่โฟกัสงานเดียวและทำได้ดี ค่าเริ่มต้นสมเหตุสมผล คำสั่งชัดเจน ไม่มี dependency ซ่อน วาง JAR แล้วกลับไปเล่นได้เลย',
    'Feature limits are enforced by the app itself, not just hidden buttons. Both editions use the same installer size and the same server engine.': 'ข้อจำกัดฟีเจอร์ถูกบังคับใช้ในแอปจริง ไม่ใช่แค่ซ่อนปุ่ม ทั้งสองรุ่นใช้ตัวติดตั้งขนาดเดียวกันและเอนจินเซิร์ฟเวอร์เดียวกัน',
    'A paid order shows a claim button. The link is signed, tied to that one order and expires after a few days; open this page again for a new one.': 'คำสั่งซื้อที่ชำระแล้วจะมีปุ่มรับไลเซนส์ ลิงก์ถูกลงนาม ผูกกับคำสั่งซื้อนั้น และหมดอายุในไม่กี่วัน กลับมาเปิดหน้านี้เพื่อขอลิงก์ใหม่',
    'Free gives you one Paper or Vanilla server. Pro removes the limits — Purpur, Fabric, Bedrock, Discord alerts and ฿289 one-time, offline license.': 'รุ่นฟรีให้เซิร์ฟเวอร์ Paper หรือ Vanilla หนึ่งตัว Pro ยกข้อจำกัดทั้งหมด Purpur, Fabric, Bedrock, แจ้งเตือน Discord และไลเซนส์ออฟไลน์จ่ายครั้งเดียว ฿289',
    'It switches on when card checkout goes live. Until then, orders are confirmed by message and your key is sent to the email address on the order.': 'จะเปิดใช้เมื่อระบบจ่ายด้วยบัตรพร้อม ระหว่างนี้ยืนยันคำสั่งซื้อทางข้อความ และส่งคีย์ไปยังอีเมลในคำสั่งซื้อ',
    'UltraTreeFeller and AutoRefill target Paper and Spigot 1.21.x. FerKunG Stacker supports 1.20.x through 1.21.x. All three require Java 17 or newer.': 'UltraTreeFeller และ AutoRefill ใช้กับ Paper และ Spigot 1.21.x ส่วน FerKunG Stacker รองรับ 1.20.x ถึง 1.21.x ทั้งสามตัวต้องใช้ Java 17 ขึ้นไป',
    'No. Version 1.x updates are included. If a future major version needs a new license, existing customers will get a clearly discounted upgrade path.': 'ไม่ต้อง รวมอัปเดต 1.x ไว้แล้ว หากเวอร์ชันหลักในอนาคตต้องใช้ไลเซนส์ใหม่ ลูกค้าเดิมจะได้รับส่วนลดอัปเกรดชัดเจน',
    'Paste the order id and the token from your confirmation message. The token works for one order only and expires, so keep the original link private.': 'วางรหัสคำสั่งซื้อและโทเคนจากข้อความยืนยัน โทเคนใช้ได้กับคำสั่งซื้อเดียวและมีวันหมดอายุ จึงควรเก็บลิงก์เดิมเป็นความลับ',
    'No. Every plugin is a standalone JAR that works on its own. FerNode simply gives you an easier way to launch, monitor and maintain the server they run on.': 'ไม่ต้อง ปลั๊กอินทุกตัวเป็น JAR เดี่ยวที่ทำงานได้เอง FerNode แค่ช่วยให้เริ่ม ดูแล และบำรุงรักษาเซิร์ฟเวอร์ที่รันมันอยู่ได้ง่ายขึ้น',
    'Run Paper, Purpur, Fabric and Bedrock servers from one desktop app. Download it free, then unlock unlimited profiles, backups and Discord alerts with Pro.': 'รันเซิร์ฟเวอร์ Paper, Purpur, Fabric และ Bedrock จากแอปเดียว ดาวน์โหลดฟรี แล้วปลดล็อกโปรไฟล์ไม่จำกัด แบ็กอัป และแจ้งเตือน Discord ด้วย Pro',
    'Yes. They use separate data folders and can run side by side. Server folders are stored as absolute paths, so existing worlds keep working after you switch.': 'ได้ ทั้งสองรุ่นใช้โฟลเดอร์ข้อมูลแยกกันและอยู่ด้วยกันได้ เพราะเก็บพาธแบบเต็ม โลกเดิมจึงยังใช้ได้หลังเปลี่ยนรุ่น',
    'Practical notes for installing plugins, running a Paper server, tuning each FerNode build and keeping a world safe — written from the actual plugin defaults.': 'บันทึกใช้งานจริงเรื่องติดตั้งปลั๊กอิน รันเซิร์ฟเวอร์ Paper ปรับแต่งแต่ละบิลด์ของ FerNode และดูแลโลกให้ปลอดภัย เขียนจากค่าเริ่มต้นจริงของปลั๊กอิน',
    'A Pro key is a perpetual license for one person. It is not tied to a machine, so you can move it to a new PC. Keys are not refundable after delivery; see the': 'คีย์ Pro เป็นไลเซนส์ถาวรสำหรับหนึ่งคน ไม่ผูกกับเครื่อง จึงย้ายไปเครื่องใหม่ได้ คีย์ไม่สามารถคืนเงินได้หลังส่งมอบ ดู',
    'Sign-in switches on when the checkout service is deployed. Until then every order is handled by message and your key is sent to the email address on the order.': 'ระบบเข้าสู่ระบบจะเปิดเมื่อบริการชำระเงินพร้อม ระหว่างนี้ทุกคำสั่งซื้อจัดการทางข้อความ และส่งคีย์ไปยังอีเมลในคำสั่งซื้อ',
    'This page never displays your license key directly. Claim links are signed, tied to one order and expire after a few days; ask for a new one if yours has expired.': 'หน้านี้ไม่แสดงไลเซนส์คีย์โดยตรง ลิงก์รับไลเซนส์ถูกลงนาม ผูกกับคำสั่งซื้อเดียว และหมดอายุในไม่กี่วัน ขอใหม่ได้ถ้าหมดอายุ',
    'Pro features lock and the app asks for a license key. Your profiles, settings, backups and world files are untouched. The trial is one-time and cannot be restarted.': 'ฟีเจอร์ Pro จะถูกล็อกและแอปจะขอไลเซนส์คีย์ โปรไฟล์ การตั้งค่า แบ็กอัป และไฟล์โลกยังอยู่ครบ การทดลองใช้มีครั้งเดียวและเริ่มใหม่ไม่ได้',
    'A key is licensed to one person and is not tied to a machine, so you can move it when you change PCs. Please do not share it publicly or use it for multiple people.': 'คีย์ออกให้หนึ่งคนและไม่ผูกกับเครื่อง ย้ายตามเมื่อเปลี่ยนคอมได้ แต่ห้ามเปิดเผยต่อสาธารณะหรือใช้ร่วมกันหลายคน',
    'Pay with PromptPay, TrueMoney or a bank transfer, then upload the slip. Credit is added only after the seller checks the slip — the request stays pending until then.': 'จ่ายผ่าน PromptPay, TrueMoney หรือโอนธนาคาร แล้วอัปโหลดสลิป เครดิตจะเข้าหลังผู้ขายตรวจสลิปแล้ว ระหว่างนั้นคำขอจะอยู่สถานะรอตรวจ',
    'on YouTube with “Server Tool Pro” and the email address for your license. We confirm the total, arrange payment, then send your key. We aim to reply within 24 hours.': 'บน YouTube พร้อมคำว่า “Server Tool Pro” และอีเมลสำหรับไลเซนส์ เราจะยืนยันยอด นัดชำระเงิน แล้วส่งคีย์ให้ โดยตั้งใจตอบกลับภายใน 24 ชั่วโมง',
    '. You can also manage cookies in your browser settings. Opting out does not necessarily mean you will see no ads; it means the ads you see may be less relevant to you.': ' และคุณยังจัดการคุกกี้ได้ในการตั้งค่าเบราว์เซอร์ การปิดไม่ได้หมายความว่าจะไม่เห็นโฆษณา แต่โฆษณาที่เห็นอาจเกี่ยวข้องกับคุณน้อยลง',
    'Sign in to see the Pro orders you placed while signed in, and open a fresh claim link for a paid order. Buying never requires an account — this page is only a shortcut.': 'เข้าสู่ระบบเพื่อดูคำสั่งซื้อ Pro ที่คุณสั่งขณะเข้าสู่ระบบ และขอลิงก์รับไลเซนส์ใหม่สำหรับคำสั่งซื้อที่ชำระแล้ว การซื้อไม่ต้องมีบัญชี หน้านี้เป็นเพียงทางลัด',
    'Credit top-ups use PromptPay, TrueMoney or a bank transfer. Send the amount, keep the slip, then sign in and upload it — credit is added only after the seller checks it.': 'การเติมเครดิตใช้ PromptPay, TrueMoney หรือโอนธนาคาร โอนเงิน เก็บสลิป แล้วเข้าสู่ระบบเพื่ออัปโหลด เครดิตจะเข้าหลังผู้ขายตรวจสอบแล้วเท่านั้น',
    'No. The license is signed with an Ed25519 key and verified inside the app. Paste the key once and it is stored locally; no account, server or background check is involved.': 'ไม่ต้อง ไลเซนส์ถูกลงนามด้วยคีย์ Ed25519 และตรวจสอบภายในแอป วางคีย์ครั้งเดียวแล้วเก็บไว้ในเครื่อง ไม่ต้องมีบัญชี ไม่ต่อเซิร์ฟเวอร์ ไม่ตรวจเบื้องหลัง',
    'Server Tool Pro licences with instant key delivery. Pay once, activate offline, and keep using the app without an account.': 'ไลเซนส์ Server Tool Pro พร้อมส่งคีย์ทันที จ่ายครั้งเดียว เปิดใช้งานแบบออฟไลน์ และใช้แอปต่อได้โดยไม่ต้องมีบัญชี',
    'For privacy questions or anything that does not fit an issue, contact through the YouTube channel. Please do not send account passwords, hosting credentials or other secrets.': 'คำถามเรื่องความเป็นส่วนตัวหรือเรื่องที่ไม่เหมาะแจ้งเป็น issue ติดต่อผ่านช่อง YouTube ได้ อย่าส่งรหัสผ่านบัญชี ข้อมูลโฮสติ้ง หรือความลับอื่น ๆ มาให้เรา',
    'Orders placed before you created an account are not imported automatically, because this service does not verify email addresses yet. Keep the claim link from your purchase message, or': 'คำสั่งซื้อที่ทำก่อนสร้างบัญชีจะไม่ถูกนำเข้ามาอัตโนมัติ เพราะบริการนี้ยังไม่ยืนยันอีเมล ให้เก็บลิงก์รับไลเซนส์จากข้อความตอนซื้อไว้ หรือ',
    'FerNode is a Windows desktop app and a small plugin library for Minecraft servers. It is built and maintained by FerKunGsXD as an independent project, not a company or a hosting platform.': 'FerNode คือแอปเดสก์ท็อปสำหรับ Windows พร้อมคลังปลั๊กอินเล็ก ๆ สำหรับเซิร์ฟเวอร์ Minecraft สร้างและดูแลโดย FerKunGsXD ในฐานะโปรเจกต์อิสระ ไม่ใช่บริษัทหรือผู้ให้บริการโฮสติ้ง',
    'The free edition is not a demo — you can create, run, monitor and back up one Paper or Vanilla server. Pro is for people who actually administer a server and want the repetitive work automated.': 'รุ่นฟรีไม่ใช่เดโม คุณสร้าง รัน ดูแล และแบ็กอัปเซิร์ฟเวอร์ Paper หรือ Vanilla ได้หนึ่งตัว ส่วน Pro เหมาะกับคนที่ดูแลเซิร์ฟเวอร์จริงและอยากให้งานซ้ำ ๆ เป็นอัตโนมัติ',
    'One focused Windows app for launching, monitoring and maintaining your Minecraft servers — Java Edition today, Bedrock Edition with Pro — plus a small library of lightweight Paper and Spigot plugins.': 'แอป Windows ตัวเดียวสำหรับเริ่ม ดูแล และบำรุงรักษาเซิร์ฟเวอร์ Minecraft ของคุณ รองรับ Java Edition ตอนนี้ และ Bedrock Edition ในรุ่น Pro พร้อมปลั๊กอิน Paper และ Spigot ขนาดเบาจำนวนหนึ่ง',
    'Payment methods are confirmed in the order conversation. License keys are delivered manually, so keep the email you used in your order. If a key does not activate, send it back and we will reissue it.': 'วิธีชำระเงินจะยืนยันกันในบทสนทนาคำสั่งซื้อ ไลเซนส์คีย์ส่งด้วยมือ จึงควรเก็บอีเมลที่ใช้สั่งซื้อไว้ หากคีย์เปิดใช้งานไม่ได้ ส่งกลับมาและเราจะออกให้ใหม่',
    'Ask about a refund window before paying. A reissue for a key that will not activate is always free. A refunded order revokes the matching license record, so keep the key from the order you are keeping.': 'สอบถามช่วงเวลาคืนเงินก่อนชำระ การออกคีย์ใหม่เมื่อเปิดใช้งานไม่ได้ไม่มีค่าใช้จ่าย คำสั่งซื้อที่คืนเงินจะถูกเพิกถอนไลเซนส์ที่ตรงกัน จึงควรเก็บคีย์ของคำสั่งซื้อที่คุณเก็บไว้',
    'We may update this policy when the site or its advertising changes. The date at the top of this page shows the latest revision. Continued use of the site after an update means the revised policy applies.': 'เราอาจปรับปรุงนโยบายนี้เมื่อเว็บไซต์หรือการโฆษณาเปลี่ยน วันที่ด้านบนของหน้านี้คือฉบับล่าสุด การใช้เว็บต่อหลังการอัปเดตถือว่ายอมรับนโยบายฉบับปรับปรุง',
    'Online card checkout is not open yet, so every order is handled by message. Nothing is charged until you have confirmed the total with us, and you receive the exact ฿289 launch price in writing before paying.': 'ยังไม่เปิดให้จ่ายด้วยบัตรออนไลน์ ทุกคำสั่งซื้อจึงจัดการทางข้อความ จะไม่มีการเรียกเก็บเงินจนคุณยืนยันยอดกับเรา และคุณจะได้รับราคาเปิดตัว ฿289 เป็นลายลักษณ์อักษรก่อนจ่าย',
    'on the activation screen, and use everything without a card, account or internet connection. When the trial ends, the app asks for a license key — your servers, settings and worlds stay exactly where they are.': 'บนหน้าจอเปิดใช้งาน และใช้ได้ทุกฟีเจอร์โดยไม่ต้องใช้บัตร บัญชี หรืออินเทอร์เน็ต เมื่อทดลองครบกำหนด แอปจะขอไลเซนส์คีย์ เซิร์ฟเวอร์ การตั้งค่า และโลกของคุณยังอยู่ที่เดิม',
    'This site links to YouTube, GitHub, Pinterest, Google and other third-party sites. Their privacy practices are governed by their own policies. We are not responsible for the content or privacy practices of those sites.': 'เว็บนี้มีลิงก์ไปยัง YouTube, GitHub, Pinterest, Google และเว็บภายนอกอื่น ๆ การจัดการความเป็นส่วนตัวของเว็บเหล่านั้นเป็นไปตามนโยบายของเขาเอง เราไม่รับผิดชอบเนื้อหาหรือนโยบายความเป็นส่วนตัวของเว็บเหล่านั้น',
    'The PromptPay QR is static: enter the amount in your banking app. Payments are reviewed by hand, so credit is never added automatically. Upload the slip on your account page and credit appears once the seller checks it.': 'คิวอาร์ PromptPay เป็นแบบคงที่ ต้องกรอกจำนวนเงินในแอปธนาคาร การชำระเงินตรวจด้วยมือ เครดิตจึงไม่เข้าโดยอัตโนมัติ อัปโหลดสลิปในหน้าบัญชี แล้วเครดิตจะเข้าหลังผู้ขายตรวจ',
    'The Pro installer includes a one-time seven-day trial that unlocks every Pro feature. The trial needs no payment method or account. After it ends, Pro features require a license key. The trial cannot be restarted, reset or transferred.': 'ตัวติดตั้ง Pro มีการทดลองใช้ 7 วันครั้งเดียวที่ปลดล็อกทุกฟีเจอร์ Pro โดยไม่ต้องใช้วิธีชำระเงินหรือบัญชี หลังหมดเวลาต้องใช้ไลเซนส์คีย์ และการทดลองใช้เริ่มใหม่ รีเซ็ต หรือโอนย้ายไม่ได้',
    'The app is tested on Windows 10 and 11. The plugins target Java 17+ and the Minecraft versions listed on the plugin cards. If a build does not match your server version, it is better to wait for a compatible release than to force it to load.': 'แอปทดสอบบน Windows 10 และ 11 ปลั๊กอินตั้งเป้าที่ Java 17 ขึ้นไปและเวอร์ชัน Minecraft ที่ระบุบนการ์ดปลั๊กอิน หากบิลด์ไม่ตรงกับเวอร์ชันเซิร์ฟเวอร์ ควรรอเวอร์ชันที่รองรับมากกว่าฝืนโหลด',
    'The free edition gets one Paper or Vanilla server online. Pro removes the limits: unlimited profiles, Purpur, Fabric and Bedrock, console commands, file editing, player tools, one-click Fabric mod installs, Discord alerts and hands-off maintenance.': 'รุ่นฟรีเปิดเซิร์ฟเวอร์ Paper หรือ Vanilla ได้หนึ่งตัว Pro ยกข้อจำกัดทั้งหมด: โปรไฟล์ไม่จำกัด, Purpur, Fabric และ Bedrock, คำสั่งคอนโซล, แก้ไขไฟล์, เครื่องมือผู้เล่น, ติดตั้งมอด Fabric คลิกเดียว, แจ้งเตือน Discord และดูแลอัตโนมัติ',
    'Orders are handled manually. After payment is confirmed, a license key is sent to the email address provided during the order. Payment methods and the final total are confirmed in the order conversation before payment. The launch price shown on the': 'คำสั่งซื้อจัดการด้วยมือ หลังยืนยันการชำระเงิน ไลเซนส์คีย์จะถูกส่งไปยังอีเมลที่ให้ไว้ตอนสั่งซื้อ วิธีชำระเงินและยอดสุดท้ายจะยืนยันในบทสนทนาก่อนจ่าย ราคาเปิดตัวที่แสดงบน',
    'Yes. The current 1.4.1 build is a Windows 64-bit portable ZIP or installer, tested on Windows 10 and 11. Java 17 or 21+ is required to run the Minecraft server itself; Bedrock servers use the official Mojang Bedrock Dedicated Server and need no Java.': 'ได้ บิลด์ 1.4.1 ปัจจุบันเป็น ZIP พกพา หรือตัวติดตั้งสำหรับ Windows 64 บิต ทดสอบบน Windows 10 และ 11 ต้องใช้ Java 17 หรือ 21 ขึ้นไปเพื่อรันเซิร์ฟเวอร์ Minecraft ส่วนเซิร์ฟเวอร์ Bedrock ใช้ Bedrock Dedicated Server ทางการของ Mojang และไม่ต้องใช้ Java',
    'Version 1.x updates are included with a Pro license. A future major version may require a new license; if that happens, existing customers will be offered a clearly discounted upgrade. You are responsible for keeping your own backups before updating.': 'อัปเดต 1.x รวมอยู่ในไลเซนส์ Pro เวอร์ชันหลักในอนาคตอาจต้องใช้ไลเซนส์ใหม่ หากเป็นเช่นนั้นลูกค้าเดิมจะได้รับส่วนลดอัปเกรดชัดเจน คุณมีหน้าที่สำรองข้อมูลเองก่อนอัปเดต',
    'FerNode is an independent project. Minecraft is a trademark of Mojang Synergies AB. FerNode is not approved by, associated with or endorsed by Mojang or Microsoft. Server software such as Paper and Spigot is maintained by its own project, not by FerNode.': 'FerNode เป็นโปรเจกต์อิสระ Minecraft เป็นเครื่องหมายการค้าของ Mojang Synergies AB FerNode ไม่ได้รับการรับรอง ไม่มีความเกี่ยวข้อง และไม่ได้รับการสนับสนุนจาก Mojang หรือ Microsoft ซอฟต์แวร์เซิร์ฟเวอร์อย่าง Paper และ Spigot ดูแลโดยโปรเจกต์ของตัวเอง ไม่ใช่ FerNode',
    'Where required by law, a consent message provided by Google will appear before advertising cookies are used. You can change your choice through that message or your browser’s cookie controls. We do not sell personal information collected through this website.': 'ในประเทศที่กฎหมายกำหนด จะมีข้อความขอความยินยอมจาก Google ก่อนใช้คุกกี้โฆษณา คุณเปลี่ยนตัวเลือกได้ผ่านข้อความนั้นหรือการตั้งค่าคุกกี้ของเบราว์เซอร์ เราไม่ขายข้อมูลส่วนบุคคลที่เก็บผ่านเว็บนี้',
    'This site is not directed at children under 13, and we do not knowingly collect personal information from children. If you believe a child has provided personal information through this site, please contact us through the YouTube channel below so we can address it.': 'เว็บนี้ไม่ได้มุ่งเป้าไปที่เด็กอายุต่ำกว่า 13 ปี และเราไม่เก็บข้อมูลส่วนบุคคลจากเด็กโดยเจตนา หากคุณเชื่อว่าเด็กได้ให้ข้อมูลส่วนบุคคลผ่านเว็บนี้ โปรดติดต่อผ่านช่อง YouTube ด้านล่างเพื่อให้เราดำเนินการ',
    'This website has no account system, contact form or newsletter, and we do not ask you for personal information. If you contact us through YouTube, GitHub or another platform, that platform’s privacy policy applies to the message and account details you use there.': 'เว็บไซต์นี้ไม่มีระบบบัญชี แบบฟอร์มติดต่อ หรือจดหมายข่าว และเราไม่ขอข้อมูลส่วนบุคคลจากคุณ หากคุณติดต่อผ่าน YouTube, GitHub หรือแพลตฟอร์มอื่น นโยบายความเป็นส่วนตัวของแพลตฟอร์มนั้นจะใช้กับข้อความและข้อมูลบัญชีที่คุณใช้',
    'Three monthly tiers are planned for people who would rather pay a smaller amount each month than ฿289 once. Monthly billing opens together with online card checkout. Until then the lifetime licence is the only plan you can buy, and the 7-day trial covers trying Pro first.': 'มีแผนสามระดับรายเดือนสำหรับคนที่อยากจ่ายน้อยลงแต่ละเดือนแทนการจ่าย ฿289 ครั้งเดียว การเรียกเก็บรายเดือนจะเปิดพร้อมระบบจ่ายบัตรออนไลน์ ระหว่างนี้มีเพียงไลเซนส์ตลอดชีพ และการทดลอง 7 วันสำหรับลอง Pro ก่อน',
    'The plugin library is deliberately small. UltraTreeFeller, AutoRefill and FerKunG Stacker each do one job, ship with documented defaults and work as standalone JARs. You do not need the FerNode app to use them, and you can install them on any compatible Paper or Spigot server.': 'คลังปลั๊กอินตั้งใจให้มีน้อยชิ้น UltraTreeFeller, AutoRefill และ FerKunG Stacker ต่างทำงานเดียว มีค่าเริ่มต้นที่เขียนไว้ครบ และใช้เป็น JAR เดี่ยวได้ ไม่ต้องใช้แอป FerNode ก็ติดตั้งบนเซิร์ฟเวอร์ Paper หรือ Spigot ที่รองรับได้',
    'FerNode is a downloadable Windows app for managing Minecraft servers. This website provides the app download, release details, a library of Minecraft plugins, screenshots and links to the creator’s social channels. You can browse and download without creating an account.': 'FerNode คือแอป Windows ที่ดาวน์โหลดได้สำหรับจัดการเซิร์ฟเวอร์ Minecraft เว็บนี้ให้ที่ดาวน์โหลด รายละเอียดรุ่นต่าง ๆ คลังปลั๊กอิน ภาพหน้าจอ และลิงก์ช่องทางโซเชียลของผู้สร้าง คุณเลือกดูและดาวน์โหลดได้โดยไม่ต้องสร้างบัญชี',
    'Server Tool Pro is provided as-is. It manages third-party server software, Java runtimes and add-ons that are not part of the app. We do not guarantee that a server, plugin, mod or world will be error-free or that data loss will never occur. Keep independent backups of anything important.': 'Server Tool Pro ให้บริการตามสภาพที่เป็นอยู่ (as-is) ตัวแอปจัดการซอฟต์แวร์เซิร์ฟเวอร์ รันไทม์ Java และส่วนเสริมของบุคคลอื่นซึ่งไม่ใช่ส่วนหนึ่งของแอป เราไม่รับประกันว่าเซิร์ฟเวอร์ ปลั๊กอิน มอด หรือโลกจะไม่มีข้อผิดพลาด หรือจะไม่เกิดการสูญหายของข้อมูล โปรดสำรองข้อมูลสำคัญไว้แยกต่างหาก',
    'Do not use Server Tool Pro to operate servers that violate Minecraft\'s end-user license agreement, applicable law, or the rules of your hosting provider. Do not attempt to bypass, extract, share or resell license keys. We may revoke a license obtained through fraud, chargeback abuse or unauthorized resale.': 'ห้ามใช้ Server Tool Pro กับเซิร์ฟเวอร์ที่ละเมิดข้อตกลงผู้ใช้ปลายทางของ Minecraft กฎหมายที่ใช้บังคับ หรือกฎของผู้ให้บริการโฮสติ้งของคุณ ห้ามพยายามข้าม ถอด แชร์ หรือขายต่อไลเซนส์คีย์ เราอาจเพิกถอนไลเซนส์ที่ได้มาจากการฉ้อโกง การใช้ chargeback ในทางที่ผิด หรือการขายต่อโดยไม่ได้รับอนุญาต',
    'Server Tool Pro is a one-time software license, not a subscription. A valid license key unlocks the Pro features of the Server Tool Pro Windows application for the 1.x release line. The free edition of Server Tool already lets you create, run, monitor and manually back up one Paper or Vanilla server without a key.': 'Server Tool Pro เป็นไลเซนส์ซอฟต์แวร์แบบจ่ายครั้งเดียว ไม่ใช่การสมัครสมาชิก คีย์ที่ถูกต้องจะปลดล็อกฟีเจอร์ Pro ของแอป Windows Server Tool Pro สำหรับสายรุ่น 1.x ส่วนรุ่นฟรีของ Server Tool สร้าง รัน ดูแล และแบ็กอัปเซิร์ฟเวอร์ Paper หรือ Vanilla หนึ่งตัวด้วยมือได้อยู่แล้วโดยไม่ต้องมีคีย์',
    'The app and plugins are free to download. This website shows advertising through Google AdSense to cover the cost of keeping the site and downloads online. Advertising is separate from the downloads: you can use the app and plugins without creating an account, and the desktop app does not require you to visit the site.': 'แอปและปลั๊กอินดาวน์โหลดฟรี เว็บนี้แสดงโฆษณาผ่าน Google AdSense เพื่อชดเชยค่าใช้จ่ายในการดูแลเว็บและไฟล์ดาวน์โหลด โฆษณาแยกจากไฟล์ดาวน์โหลด คุณใช้แอปและปลั๊กอินได้โดยไม่ต้องสร้างบัญชี และแอปเดสก์ท็อปไม่จำเป็นต้องเข้าเว็บนี้',
    'The app collects the routine parts of running a server: starting and stopping a server, watching CPU and memory, taking backups and installing Modrinth add-ons. The goal is not to replace a control panel or a hosting service. It is to make a server on your own PC easier to run without hiding what is happening underneath.': 'แอปรวบรวมงานประจำของการรันเซิร์ฟเวอร์ไว้ด้วยกัน ทั้งเริ่มและหยุดเซิร์ฟเวอร์ ดูซีพียูและหน่วยความจำ สำรองข้อมูล และติดตั้งส่วนเสริม Modrinth เป้าหมายไม่ใช่แทน control panel หรือบริการโฮสติ้ง แต่ทำให้เซิร์ฟเวอร์บนคอมของคุณรันง่ายขึ้นโดยไม่ปิดบังสิ่งที่เกิดขึ้นข้างใต้',
    'License keys are digitally signed and verified locally by the application. Activation does not contact an activation server and does not require an internet connection. The key is stored on your computer. Removing the application\'s data folder or deactivating the key removes that local copy, after which the same key can be activated again.': 'ไลเซนส์คีย์ถูกลงนามดิจิทัลและตรวจสอบในเครื่องโดยตัวแอป การเปิดใช้งานไม่ติดต่อเซิร์ฟเวอร์ใด ๆ และไม่ต้องใช้อินเทอร์เน็ต คีย์ถูกเก็บไว้ในคอมพิวเตอร์ของคุณ การลบโฟลเดอร์ข้อมูลของแอปหรือยกเลิกการเปิดใช้งานจะลบคีย์ในเครื่องนั้น หลังจากนั้นคีย์เดิมสามารถเปิดใช้งานใหม่ได้',
    'The site is served by a third-party hosting provider. Like most web servers, it may automatically log technical information such as your IP address, browser type, requested files and timestamps for security, reliability and abuse prevention. These logs are not used by us to identify individual visitors and are not combined with advertising data by us.': 'เว็บนี้ให้บริการผ่านผู้ให้บริการโฮสติ้งภายนอก ซึ่งเหมือนเว็บเซิร์ฟเวอร์ทั่วไปอาจบันทึกข้อมูลทางเทคนิคอัตโนมัติ เช่น ไอพี ชนิดเบราว์เซอร์ ไฟล์ที่ขอ และเวลา เพื่อความปลอดภัย ความเสถียร และป้องกันการใช้งานในทางที่ผิด เราไม่ใช้บันทึกเหล่านี้ระบุตัวผู้เข้าชมรายบุคคล และไม่นำไปรวมกับข้อมูลโฆษณา',
    'Not yet. Monthly tiers are planned but not on sale, because online card checkout is not live. Today the only purchase is the ฿289 lifetime licence, which never renews. When monthly billing opens, a monthly licence will expire at the end of the paid period and can be cancelled before the next renewal, while a lifetime licence stays perpetual regardless.': 'ยังไม่มี แพ็กเกจรายเดือนอยู่ในแผนแต่ยังไม่เปิดขาย เพราะระบบจ่ายบัตรออนไลน์ยังไม่พร้อม วันนี้มีเพียงไลเซนส์ตลอดชีพ ฿289 ที่ไม่ต่ออายุ เมื่อเปิดระบบรายเดือน ไลเซนส์รายเดือนจะหมดอายุเมื่อสิ้นรอบที่จ่ายและยกเลิกก่อนรอบถัดไปได้ ส่วนไลเซนส์ตลอดชีพยังคงอยู่ตลอดไป',
    'Because a license key is a digital product delivered immediately, purchases are final once the key has been delivered. If a key does not activate or you were charged incorrectly, contact us and we will investigate and, where appropriate, reissue the key or refund the purchase. Nothing in these terms limits rights you have under applicable consumer law.': 'เนื่องจากไลเซนส์คีย์เป็นสินค้าดิจิทัลที่ส่งมอบทันที การซื้อจึงถือเป็นที่สิ้นสุดเมื่อส่งคีย์แล้ว หากคีย์เปิดใช้งานไม่ได้หรือถูกเรียกเก็บเงินผิดพลาด โปรดติดต่อเรา เราจะตรวจสอบและออกคีย์ใหม่หรือคืนเงินตามความเหมาะสม ไม่มีข้อใดในข้อกำหนดนี้จำกัดสิทธิ์ที่คุณมีตามกฎหมายคุ้มครองผู้บริโภค',
    'A license is issued to one person for personal or commercial use on servers that person operates. It is not tied to a specific computer, so you may move it to a replacement PC. You may install the app on more than one PC that you personally use, but you may not share the key publicly, resell it, sublicense it, or use one key for multiple people or teams.': 'ไลเซนส์ออกให้บุคคลหนึ่งคนเพื่อใช้ส่วนตัวหรือเชิงพาณิชย์บนเซิร์ฟเวอร์ที่บุคคลนั้นดูแล ไม่ผูกกับคอมพิวเตอร์เครื่องใดเครื่องหนึ่ง จึงย้ายไปเครื่องใหม่ได้ ติดตั้งแอปบนหลายเครื่องที่คุณใช้เองได้ แต่ห้ามเปิดเผยคีย์ต่อสาธารณะ ขายต่อ ให้สิทธิ์ช่วง หรือใช้คีย์เดียวกับหลายคนหรือหลายทีม',
    'This site uses Google AdSense to display advertisements. Google and its partners may use cookies, web beacons and similar technologies to collect information about your visits to this and other websites in order to provide ads, measure their performance and prevent fraud. This may include your IP address, approximate location, browser and device information, and the pages you visit.': 'เว็บนี้ใช้ Google AdSense ในการแสดงโฆษณา Google และพันธมิตรอาจใช้คุกกี้ เว็บบีคอน และเทคโนโลยีคล้ายกันเพื่อเก็บข้อมูลการเข้าชมเว็บนี้และเว็บอื่น เพื่อแสดงโฆษณา วัดผล และป้องกันการฉ้อโกง ข้อมูลเหล่านี้อาจรวมถึงไอพี ตำแหน่งโดยประมาณ ข้อมูลเบราว์เซอร์และอุปกรณ์ และหน้าที่คุณเข้าชม',
    'Monthly pricing is a launch proposal: the tiers, limits and prices can still change before they go on sale, and no monthly plan can be bought on this page today. A ฿289 lifetime licence stays perpetual, is not limited by a monthly server cap, and is not affected if you never subscribe. When monthly billing opens it will be handled by Stripe with card and PromptPay, and you will be able to cancel from the billing portal.': 'ราคารายเดือนเป็นข้อเสนอช่วงเปิดตัว ระดับแพ็กเกจ ข้อจำกัด และราคายังเปลี่ยนได้ก่อนเปิดขาย และวันนี้ยังซื้อแพ็กเกจรายเดือนบนหน้านี้ไม่ได้ ไลเซนส์ตลอดชีพ ฿289 ยังคงอยู่ตลอดไป ไม่จำกัดจำนวนเซิร์ฟเวอร์รายเดือน และไม่กระทบหากคุณไม่สมัครเลย เมื่อเปิดระบบรายเดือนจะใช้ Stripe รองรับบัตรและ PromptPay และยกเลิกได้จากหน้าจัดการการเรียกเก็บเงิน',
    'App and plugin download links point to files served by this site or its hosting provider. The hosting provider may record the request as described above. FerNode runs locally on your Windows PC, and the plugins run on your own Minecraft server; this policy covers this website, not data that the desktop app or a plugin may store locally after installation. Plugin downloads are provided as-is, and you should back up your server before installing or replacing any plugin.': 'ลิงก์ดาวน์โหลดแอปและปลั๊กอินชี้ไปยังไฟล์ที่ให้บริการโดยเว็บนี้หรือผู้ให้บริการโฮสติ้ง ซึ่งอาจบันทึกคำขอตามที่อธิบายข้างต้น FerNode ทำงานในเครื่อง Windows ของคุณ และปลั๊กอินทำงานบนเซิร์ฟเวอร์ Minecraft ของคุณเอง นโยบายนี้ครอบคลุมเฉพาะเว็บไซต์ ไม่รวมข้อมูลที่แอปหรือปลั๊กอินอาจเก็บไว้ในเครื่องหลังติดตั้ง ไฟล์ปลั๊กอินให้ตามสภาพที่เป็นอยู่ และคุณควรสำรองเซิร์ฟเวอร์ก่อนติดตั้งหรือเปลี่ยนปลั๊กอินทุกครั้ง',
    /* --- account page ------------------------------------------- */
    'Sign in to see your Server Tool Pro orders and claim links. A purchase never requires an account, so you can keep ordering by message.': 'เข้าสู่ระบบเพื่อดูคำสั่งซื้อ Server Tool Pro และลิงก์รับไลเซนส์ การซื้อไม่จำเป็นต้องมีบัญชี คุณยังสั่งซื้อทางข้อความได้',
    'Your account and orders': 'บัญชีและคำสั่งซื้อของคุณ',
    'Sign in to see your Server Tool Pro orders and claim links.': 'เข้าสู่ระบบเพื่อดูคำสั่งซื้อ Server Tool Pro และลิงก์รับไลเซนส์',
    'Copy failed': 'คัดลอกไม่สำเร็จ',
    'Copy failed — select the number manually.': 'คัดลอกไม่สำเร็จ — กรุณาเลือกเลขบัญชีด้วยตัวเอง',
    'Email or password is incorrect.': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
    'An account with this email already exists. Sign in instead.': 'มีบัญชีที่ใช้อีเมลนี้อยู่แล้ว กรุณาเข้าสู่ระบบแทน',
    'Use a password with at least 10 characters.': 'รหัสผ่านต้องมีอย่างน้อย 10 ตัวอักษร',
    'Enter a valid email address.': 'กรุณากรอกอีเมลให้ถูกต้อง',
    'Too many attempts. Wait a minute and try again.': 'พยายามหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่',
    'Not enough credit for this plan. Ask the seller to add credit.': 'เครดิตไม่พอสำหรับแพ็กเกจนี้ กรุณาขอให้ผู้ขายเติมเครดิต',
    'Credit can only buy one-time licences.': 'เครดิตใช้ซื้อได้เฉพาะไลเซนส์แบบจ่ายครั้งเดียว',
    'Enter an amount between ฿10 and ฿100,000.': 'กรอกจำนวนระหว่าง ฿10 ถึง ฿100,000',
    'Choose PromptPay, TrueMoney or a bank transfer.': 'เลือก PromptPay, TrueMoney หรือโอนผ่านธนาคาร',
    'Upload a JPG, PNG, WebP image or a PDF slip.': 'อัปโหลดสลิปเป็นไฟล์ JPG, PNG, WebP หรือ PDF',
    'Upload the payment slip before sending.': 'กรุณาอัปโหลดสลิปการชำระเงินก่อนกดส่ง',
    'The slip must be 5 MB or smaller.': 'ไฟล์สลิปต้องมีขนาดไม่เกิน 5 MB',
    'The note is too long. Keep it under 300 characters.': 'หมายเหตุยาวเกินไป กรุณาไม่เกิน 300 ตัวอักษร',
    'Sign in again to continue.': 'กรุณาเข้าสู่ระบบใหม่เพื่อดำเนินการต่อ',
    'Claim license key': 'รับไลเซนส์คีย์',
    'Payment received. The claim button appears once the licence has been issued — reload in a moment.': 'ได้รับชำระเงินแล้ว ปุ่มรับไลเซนส์จะขึ้นเมื่อออกไลเซนส์เสร็จ กรุณารีเฟรชอีกครั้ง',
    'Waiting for payment confirmation.': 'รอการยืนยันการชำระเงิน',
    'Credit added': 'เติมเครดิต',
    'Credit purchase': 'ซื้อด้วยเครดิต',
    'Refund to credit': 'คืนเงินเข้าเครดิต',
    ' · ready to upload': ' · พร้อมอัปโหลด',
    'Preview of ': 'ตัวอย่างไฟล์ ',
    'Requested ': 'ขอเมื่อ ',
    ' · reviewed ': ' · ตรวจเมื่อ ',
    'Seller note: ': 'หมายเหตุผู้ขาย: ',
    'Slip: ': 'สลิป: ',
    'Buy for ': 'ซื้อในราคา ',
    'Need ': 'ต้องใช้ ',
    ' more': ' เพิ่ม',
    'No one-time plan is available right now.': 'ยังไม่มีแพ็กเกจแบบจ่ายครั้งเดียวในขณะนี้',
    'Use ': 'ใช้ ',
    ' credit for ': ' เครดิตสำหรับ ',
    '? Credit cannot be withdrawn or moved to another account.': '? เครดิตถอนออกหรือโอนไปบัญชีอื่นไม่ได้',
    'Credit used. Opening your claim link…': 'ใช้เครดิตแล้ว กำลังเปิดลิงก์รับไลเซนส์…',
    'Request sent. Credit is added after the seller checks the slip.': 'ส่งคำขอแล้ว เครดิตจะเข้าหลังผู้ขายตรวจสลิป',
    'Top-up request sent.': 'ส่งคำขอเติมเครดิตแล้ว',
    'Enter your email and password.': 'กรอกอีเมลและรหัสผ่าน',
    'Your orders.': 'คำสั่งซื้อของคุณ',
    'Orders': 'คำสั่งซื้อ',
    /* --- cosmetics page ----------------------------------------- */
    'Cosmetics — FerNode Minecraft SMP': 'คอสเมติก — FerNode Minecraft SMP',
    'Hats, particle trails, auras, chat prefixes and join messages for the FerNode Minecraft SMP. Buy with credit and the item arrives in-game automatically, on Java and Bedrock.': 'หมวก เทรลอนุภาค ออร่า คำนำหน้าแชท และข้อความเข้าเซิร์ฟเวอร์สำหรับ FerNode SMP ซื้อด้วยเครดิตแล้วของจะเข้าเกมอัตโนมัติทั้ง Java และ Bedrock',
    'Official cosmetics store': 'ร้านคอสเมติกอย่างเป็นทางการ',
    'Cosmetics': 'คอสเมติก',
    'Auras': 'ออร่า',
    'Aura': 'ออร่า',
    'Ranks': 'ยศ',
    'Wear it in every world.': 'สวมได้ทุกโลก',
    'Seen by Java and Bedrock.': 'เห็นได้ทั้ง Java และ Bedrock',
    'Hats, particle trails, auras, chat prefixes and join messages. Buy with account credit and the item arrives in-game on its own — usually within 30 seconds, even while you are offline.': 'หมวก เทรลอนุภาค ออร่า คำนำหน้าแชท และข้อความเข้าเซิร์ฟเวอร์ ซื้อด้วยเครดิตในบัญชีแล้วของจะเข้าเกมเอง โดยปกติภายใน 30 วินาที แม้คุณจะออฟไลน์อยู่',
    'Browse cosmetics': 'เลือกดูคอสเมติก',
    'Top up credit': 'เติมเครดิต',
    'Delivered automatically': 'ส่งเข้าเกมอัตโนมัติ',
    'THE COLLECTION': 'คอลเลกชัน',
    'Pick your look': 'เลือกสไตล์ของคุณ',
    'Every cosmetic is a permanent unlock on your account. Equip it in-game with': 'คอสเมติกทุกชิ้นปลดล็อกถาวรในบัญชีของคุณ สวมใส่ในเกมด้วย',
    'Hats': 'หมวก',
    'Trails': 'เทรล',
    'Prefixes': 'คำนำหน้า',
    'Join messages': 'ข้อความเข้า',
    'Hat': 'หมวก',
    'Trail': 'เทรล',
    'Chat prefix': 'คำนำหน้าแชท',
    'Join message': 'ข้อความเข้า',
    'Sign in to buy': 'เข้าสู่ระบบเพื่อซื้อ',
    'Loading cosmetics…': 'กำลังโหลดคอสเมติก…',
    'No cosmetics in this category yet.': 'ยังไม่มีคอสเมติกในหมวดนี้',
    'HOW IT WORKS': 'ขั้นตอนการซื้อ',
    'Bought on the web. Worn in the game.': 'ซื้อบนเว็บ สวมในเกม',
    'Three steps, one account. The server checks for new purchases every 30 seconds, so you do not need to wait for staff.': 'สามขั้นตอนด้วยบัญชีเดียว เซิร์ฟเวอร์ตรวจรายการซื้อใหม่ทุก 30 วินาที จึงไม่ต้องรอทีมงาน',
    'Pick a cosmetic': 'เลือกคอสเมติก',
    'It arrives in-game': 'ของเข้าเกม',
    'Sign in, choose an item and type your Minecraft username. Java names are case-sensitive; Bedrock names through Geyser start with a dot, for example': 'เข้าสู่ระบบ เลือกไอเทม แล้วกรอกชื่อ Minecraft ของคุณ ชื่อ Java ต้องตรงตัวพิมพ์ ส่วนชื่อ Bedrock ผ่าน Geyser จะขึ้นต้นด้วยจุด เช่น',
    'The purchase is queued and the server delivers it on its next check. Run': 'รายการซื้อจะเข้าคิว และเซิร์ฟเวอร์ส่งของในการตรวจครั้งถัดไป ใช้คำสั่ง',
    'to equip it. If the server is offline, the item waits and is delivered when it returns.': 'เพื่อสวมใส่ หากเซิร์ฟเวอร์ออฟไลน์ ของจะรอและส่งให้เมื่อกลับมา',
    'Before you buy': 'ก่อนซื้อ',
    'Read this': 'อ่านก่อน',
    'Join once first.': 'เข้าเซิร์ฟเวอร์ก่อนอย่างน้อย 1 ครั้ง',
    'The server delivers to the exact username you enter. If you have never joined, join the server once before buying so the name is known.': 'เซิร์ฟเวอร์ส่งของให้ชื่อผู้ใช้ที่คุณกรอกตรงตัว หากยังไม่เคยเข้า ให้เข้าเซิร์ฟเวอร์ก่อนซื้อหนึ่งครั้งเพื่อให้ระบบรู้จักชื่อ',
    'Bedrock names have a dot.': 'ชื่อ Bedrock มีจุดนำหน้า',
    'Geyser prefixes Bedrock players, so the in-game name is': 'Geyser จะเติมจุดหน้าชื่อผู้เล่น Bedrock ชื่อในเกมจึงเป็น',
    'Cosmetics are permanent.': 'คอสเมติกเป็นของถาวร',
    'A bought item stays unlocked on that username for the current SMP season.': 'ไอเทมที่ซื้อแล้วจะปลดล็อกอยู่ในชื่อนั้นตลอดฤดูกาล SMP ปัจจุบัน',
    'Credit is not cash.': 'เครดิตไม่ใช่เงินสด',
    'Credit cannot be withdrawn or moved to another account.': 'เครดิตถอนออกหรือโอนไปบัญชีอื่นไม่ได้',
    'How fast does the item arrive?': 'ของเข้าภายในกี่นาที?',
    'Usually within 30 seconds of a successful purchase. The server polls for new items on a timer, so a slow tick or a restart can add a short delay. Nothing is lost while the server is offline.': 'โดยปกติภายใน 30 วินาทีหลังซื้อสำเร็จ เซิร์ฟเวอร์ตรวจรายการใหม่ตามเวลา หากเซิร์ฟเวอร์หน่วงหรือรีสตาร์ทอาจช้าเล็กน้อย และไม่มีของหายระหว่างเซิร์ฟเวอร์ออฟไลน์',
    'Do cosmetics work on Bedrock?': 'คอสเมติกใช้กับ Bedrock ได้ไหม?',
    'Yes. Hats are vanilla head items, trails and auras are server-side particles, and prefixes and join messages are chat text, so Geyser shows all of them on Bedrock too.': 'ได้ หมวกเป็นไอเทมหัววานิลลา เทรลและออร่าเป็นอนุภาคฝั่งเซิร์ฟเวอร์ ส่วนคำนำหน้าและข้อความเข้าเป็นข้อความแชท Geyser จึงแสดงทั้งหมดบน Bedrock ได้',
    'I typed the wrong username. What now?': 'พิมพ์ชื่อผิดต้องทำอย่างไร?',
    'Open a ticket in Discord with the order id. Staff can move a grant to the right name before it is delivered, or requeue it if delivery failed.': 'เปิดตั๋วใน Discord พร้อมรหัสคำสั่งซื้อ ทีมงานย้ายรายการไปยังชื่อที่ถูกต้องก่อนส่งได้ หรือส่งซ้ำหากการส่งล้มเหลว',
    'Where do I equip a cosmetic?': 'สวมคอสเมติกที่ไหน?',
    'Run': 'ใช้คำสั่ง',
    'in-game. Each cosmetic fills one slot: hat, trail, aura, prefix or join message. You can change them at any time.': 'ในเกม คอสเมติกแต่ละชิ้นอยู่ในช่องเดียว ได้แก่ หมวก เทรล ออร่า คำนำหน้า หรือข้อความเข้า และเปลี่ยนได้ตลอดเวลา',
    'Can I buy with in-game coins?': 'ซื้อด้วยเหรียญในเกมได้ไหม?',
    'Yes. The same cosmetics appear in the': 'ได้ คอสเมติกชุดเดียวกันปรากฏใน',
    'menu and can be bought with coins. The website is for paying with real money.': 'และซื้อด้วยเหรียญได้ ส่วนเว็บใช้จ่ายด้วยเงินจริง',
    'Are cosmetics refundable?': 'คอสเมติกขอคืนเงินได้ไหม?',
    'Cosmetics are digital goods and are non-refundable once delivered. If something goes wrong, contact us in Discord and we will fix it.': 'คอสเมติกเป็นสินค้าดิจิทัล ไม่สามารถคืนเงินได้หลังส่งมอบแล้ว หากมีปัญหา ติดต่อเราใน Discord แล้วเราจะช่วยแก้ให้',
    'Get your credit and pick a look.': 'เติมเครดิตแล้วเลือกสไตล์ของคุณ',
    'Top up with PromptPay, then buy any cosmetic on this page.': 'เติมเครดิตด้วย PromptPay แล้วซื้อคอสเมติกใดก็ได้ในหน้านี้',
    'Open your account': 'เปิดบัญชีของคุณ',
    'Buy cosmetic': 'ซื้อคอสเมติก',
    'Minecraft username': 'ชื่อ Minecraft',
    'Exactly as it appears in-game. Bedrock names through Geyser start with a dot.': 'ตรงกับที่แสดงในเกม ชื่อ Bedrock ผ่าน Geyser จะขึ้นต้นด้วยจุด',
    'Pay with credit': 'จ่ายด้วยเครดิต',
    'The item is delivered to this username automatically. Credit cannot be withdrawn.': 'ของจะถูกส่งให้ชื่อนี้โดยอัตโนมัติ เครดิตถอนออกไม่ได้',
    'Store offline': 'ร้านออฟไลน์',
    'Online buying is offline right now. You can still buy cosmetics in-game with /cosmetics.': 'ระบบซื้อออนไลน์ปิดอยู่ชั่วคราว คุณยังซื้อคอสเมติกในเกมด้วย /cosmetics ได้',
    'In-game delivery is being configured. Please check back soon or ask in Discord.': 'กำลังตั้งค่าระบบส่งของเข้าเกม กรุณากลับมาใหม่ภายหลังหรือสอบถามใน Discord',
    'In-game delivery is being configured. Please ask in Discord.': 'กำลังตั้งค่าระบบส่งของเข้าเกม กรุณาสอบถามใน Discord',
    'Could not load the cosmetics catalogue. Check your connection and refresh.': 'โหลดรายการคอสเมติกไม่ได้ กรุณาตรวจการเชื่อมต่อแล้วรีเฟรช',
    'That username is not valid. Use 3–16 letters, digits or underscores; Bedrock names may start with a dot.': 'ชื่อผู้ใช้ไม่ถูกต้อง ใช้ตัวอักษร ตัวเลข หรือ _ ยาว 3–16 ตัว และชื่อ Bedrock อาจมีจุดนำหน้าได้',
    'Not enough credit. Top up on your account page, then try again.': 'เครดิตไม่พอ เติมเครดิตในหน้าบัญชีแล้วลองใหม่',
    'This cosmetic is no longer sold. Refresh the page.': 'คอสเมติกนี้เลิกขายแล้ว กรุณารีเฟรชหน้า',
    'Your session expired. Sign in again on the account page.': 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่ในหน้าบัญชี',
    'Enter a valid Minecraft username. Bedrock names start with a dot.': 'กรอกชื่อ Minecraft ให้ถูกต้อง ชื่อ Bedrock จะมีจุดนำหน้า',
    'Buying…': 'กำลังซื้อ…',
    /* --- crate keys --------------------------------------------- */
    'Crate keys': 'กุญแจกล่องสุ่ม',
    'Mystery keys': 'กุญแจสุ่ม FerNode',
    'Single keys and bundles · in-game': 'กุญแจเดี่ยวและชุด · ในเกม',
    'Rank upgrades': 'อัปเกรดยศ',
    'VIP, Elite, Legend · in-game': 'VIP, Elite, Legend · ในเกม',
    '03 · Crate keys': '03 · กุญแจกล่องสุ่ม',
    '04 · SMP ranks': '04 · ยศ SMP',
    '05 · Guides': '05 · คู่มือ',
    '06 · Orders': '06 · คำสั่งซื้อ',
    'Keys for the mystery crates.': 'กุญแจสำหรับกล่องสุ่ม',
    'Loading keys…': 'กำลังโหลดกุญแจ…',
    'Mystery crate': 'กล่องสุ่ม FerNode',
    'Legend crate': 'กล่องตำนาน',
    'Filter crate keys': 'กรองกุญแจกล่องสุ่ม',
    'Crate keys need JavaScript': 'กุญแจกล่องสุ่มต้องใช้ JavaScript',
    'You can still buy keys in-game with ': 'คุณยังซื้อกุญแจในเกมได้ด้วย ',
    'Keys are delivered to your Minecraft name automatically, usually within 30 seconds.': 'กุญแจจะถูกส่งให้ชื่อ Minecraft ของคุณอัตโนมัติ โดยปกติภายใน 30 วินาที',
    'Open them in-game with /crate. Bundles of five cost less per key.': 'เปิดในเกมด้วย /crate ชุด 5 ดอกราคาต่อดอกถูกกว่า',
    'Ranks are sold on their own page.': 'ยศมีขายแยกในหน้าของตัวเอง',
    'Everything here is digital: a licence key in your browser, a cosmetic or crate key for the SMP, a guide for the app, or an order to track.': 'ทุกอย่างที่นี่เป็นสินค้าดิจิทัล: ไลเซนส์คีย์ในเบราว์เซอร์ คอสเมติกหรือกุญแจกล่องสุ่มสำหรับ SMP คู่มือสำหรับแอป หรือรายการสั่งซื้อให้ติดตาม',
    /* --- shop.js product copy ----------------------------------- */
    'Server Tool Pro — Lifetime': 'Server Tool Pro — ตลอดชีพ',
    'One-time licence': 'ไลเซนส์จ่ายครั้งเดียว',
    'Card checkout is not connected yet. Licence details and credit purchases still work.': 'ระบบชำระเงินด้วยบัตรยังไม่เชื่อมต่อ รายละเอียดไลเซนส์และการซื้อด้วยเครดิตยังใช้งานได้',
    'Every Pro feature unlocked, unlimited servers, offline activation. Pay once and keep using the licence.': 'ปลดล็อกทุกฟีเจอร์ Pro เซิร์ฟเวอร์ไม่จำกัด เปิดใช้งานออฟไลน์ จ่ายครั้งเดียวแล้วใช้ไลเซนส์ต่อได้',
    'Unlimited server profiles and worlds': 'โปรไฟล์เซิร์ฟเวอร์และโลกไม่จำกัด',
    'Purpur, Fabric and Bedrock support': 'รองรับ Purpur, Fabric และ Bedrock',
    'Console commands, file editor and player tools': 'คำสั่งคอนโซล ตัวแก้ไขไฟล์ และเครื่องมือผู้เล่น',
    'One-click Fabric mod installs': 'ติดตั้งมอด Fabric ในคลิกเดียว',
    'Scheduled backups, Discord alerts and auto-restart': 'แบ็กอัปตามกำหนด แจ้งเตือน Discord และรีสตาร์ทอัตโนมัติ',
    'Offline activation — the app never needs an account': 'เปิดใช้งานออฟไลน์ แอปไม่ต้องมีบัญชีเลย',
    'How delivery works': 'การส่งมอบเป็นอย่างไร',
    'After payment the shop issues a signed licence key immediately. Open the claim link, copy the key, then paste it into Server Tool → Settings → License. The key verifies offline, so the app keeps working without a network.': 'หลังชำระเงิน ร้านจะออกไลเซนส์คีย์ที่ลงนามแล้วทันที เปิดลิงก์รับไลเซนส์ คัดลอกคีย์ แล้ววางใน Server Tool → Settings → License คีย์ตรวจสอบแบบออฟไลน์ แอปจึงทำงานได้โดยไม่ต้องต่อเน็ต',
    'What is included': 'สิ่งที่รวมอยู่ด้วย',
    'A perpetual licence for Server Tool Pro 1.x, including updates in that major version. It is one licence for the computers you own; sharing keys publicly is not allowed.': 'ไลเซนส์ถาวรสำหรับ Server Tool Pro 1.x รวมอัปเดตในเวอร์ชันหลักนี้ เป็นไลเซนส์เดียวสำหรับคอมพิวเตอร์ที่คุณเป็นเจ้าของ ห้ามเผยแพร่คีย์ต่อสาธารณะ',
    'Trial first': 'ลองก่อนซื้อ',
    'The Pro build includes a 7-day trial. Install it, run a server, and only buy a key if the workflow fits you.': 'รุ่น Pro มีทดลองใช้ 7 วัน ติดตั้ง รันเซิร์ฟเวอร์ แล้วค่อยซื้อคีย์ถ้าวิธีทำงานเข้ากับคุณ',
    'Windows 10/11 · offline activation · 1.x updates included': 'Windows 10/11 · เปิดใช้งานออฟไลน์ · รวมอัปเดต 1.x',
    'Server Tool Pro — Monthly': 'Server Tool Pro — รายเดือน',
    'Every Pro feature, billed monthly. Not on sale until a real recurring price exists.': 'ใช้ทุกฟีเจอร์ Pro แบบรายเดือน ยังไม่เปิดขายจนกว่าจะมีราคาต่ออายุจริง',
    'Every Pro feature while the subscription is active': 'ทุกฟีเจอร์ Pro ระหว่างที่ยังสมัครอยู่',
    'Cancel at the end of the billing period': 'ยกเลิกได้เมื่อสิ้นรอบบิล',
    'Card payment and Customer Portal access': 'จ่ายด้วยบัตรและเข้า Customer Portal ได้',
    'Switches on only when a recurring price is configured': 'เปิดใช้เมื่อตั้งราคาต่ออายุไว้แล้วเท่านั้น',
    'Why it is not on sale': 'ทำไมยังไม่เปิดขาย',
    'A monthly plan needs a real recurring price and stored card. Planning numbers shown on the Pro page are placeholders for tiers, not an offer. Credit cannot pay for a subscription because renewals need a card.': 'แพ็กเกจรายเดือนต้องมีราคาต่ออายุจริงและบัตรที่บันทึกไว้ ตัวเลขบนหน้า Pro เป็นเพียงตัวเลขวางแผนระดับแพ็กเกจ ไม่ใช่ข้อเสนอ และใช้เครดิตจ่ายค่าสมาชิกไม่ได้เพราะการต่ออายุต้องใช้บัตร',
    'Paper plugin': 'ปลั๊กอิน Paper',
    'SHIFT + hit fells the whole tree': 'กด SHIFT + ตี เพื่อโค่นทั้งต้น',
    'Progress display and configurable cooldown': 'แสดงความคืบหน้าและตั้งคูลดาวน์ได้',
    'Protects nearby saplings and player builds': 'ปกป้องต้นอ่อนและสิ่งก่อสร้างของผู้เล่นข้างเคียง',
    'Drops behave like normal block breaks': 'ไอเท็มที่ตกได้เหมือนขุดบล็อกปกติ',
    'Drop the JAR into plugins/ and restart the server. Works on Paper 1.21.x. Full settings and permissions are in the plugin guide.': 'วางไฟล์ JAR ใน plugins/ แล้วรีสตาร์ทเซิร์ฟเวอร์ ใช้ได้บน Paper 1.21.x การตั้งค่าและสิทธิ์ทั้งหมดอยู่ในคู่มือปลั๊กอิน',
    'Free download · no account needed': 'ดาวน์โหลดฟรี · ไม่ต้องมีบัญชี',
    'Ready to download': 'พร้อมดาวน์โหลด',
    'Nearby drops merge into readable stacks': 'ไอเท็มที่ตกใกล้กันถูกรวมเป็นกองที่อ่านง่าย',
    'Visible stack counts in the world': 'เห็นจำนวนในกองชัดเจนในโลก',
    'Custom stacks top up free inventory slots on pickup': 'กองที่กำหนดเองจะเติมช่องว่างในกระเป๋าเมื่อเก็บของ',
    'Runs on Paper and Spigot 1.20 - 1.21': 'ใช้ได้บน Paper และ Spigot 1.20 - 1.21',
    'Drop the JAR into plugins/ and restart. No dependencies. Stack limits and merge radius are configurable in config.yml.': 'วางไฟล์ JAR ใน plugins/ แล้วรีสตาร์ท ไม่มี dependency จำนวนกองสูงสุดและรัศมีรวมกองตั้งได้ใน config.yml',
    'Refills the held item from the inventory': 'เติมไอเท็มในมือจากกระเป๋า',
    'Works after block breaks and tool breakage': 'ทำงานเมื่อขุดบล็อกและเมื่อเครื่องมือพัง',
    'Ignore list keeps custom gear untouched': 'รายการยกเว้นช่วยไม่ให้ไปยุ่งกับไอเท็มพิเศษ',
    'Lightweight: a single JAR, no dependencies': 'เบา: ไฟล์ JAR เดียว ไม่มี dependency',
    'Drop the JAR into plugins/ and restart. Works on Paper 1.21.x. Add items to the ignore list if another plugin manages them.': 'วางไฟล์ JAR ใน plugins/ แล้วรีสตาร์ท ใช้ได้บน Paper 1.21.x ถ้าปลั๊กอินอื่นดูแลไอเท็มอยู่ ให้เพิ่มในรายการยกเว้น',
    'FerNode Plugin Bundle': 'ชุดปลั๊กอิน FerNode',
    'All three plugins': 'ปลั๊กอินทั้งสาม',
    '3 JARs': '3 ไฟล์ JAR',
    'Install notes': 'วิธีติดตั้ง',
    'UltraTreeFeller, FerKunG Stacker and AutoRefill in one ZIP with install notes, for a fresh Paper server.': 'UltraTreeFeller, FerKunG Stacker และ AutoRefill รวมใน ZIP เดียวพร้อมวิธีติดตั้ง สำหรับเซิร์ฟเวอร์ Paper ใหม่',
    'All three plugins at their current versions': 'ปลั๊กอินทั้งสามเวอร์ชันล่าสุด',
    'Install notes for Paper and Spigot': 'วิธีติดตั้งสำหรับ Paper และ Spigot',
    'Same files as the individual downloads': 'ไฟล์เดียวกับที่ดาวน์โหลดแยก',
    'Unzip into plugins/, delete any older copies of the same JARs, then restart the server. Read the included notes for commands and permissions.': 'แตกไฟล์ลง plugins/ ลบ JAR ตัวเดิมรุ่นเก่าออก แล้วรีสตาร์ทเซิร์ฟเวอร์ อ่านวิธีที่ให้มาเรื่องคำสั่งและสิทธิ์',
    'Request failed (': 'คำขอล้มเหลว (',
    'Planned — not on sale yet': 'อยู่ในแผน — ยังไม่เปิดขาย',
    'Checkout opens when the payment service is live': 'เปิดสั่งซื้อเมื่อระบบชำระเงินพร้อม',
    'Unknown product': 'ไม่พบสินค้านี้',
    'Checkout is not open yet': 'ยังไม่เปิดให้สั่งซื้อ',
    'Not priced': 'ยังไม่กำหนดราคา',
    'Search the shop': 'ค้นหาร้านค้า',
    'Search products, plugins, licences': 'ค้นหาสินค้า ปลั๊กอิน ไลเซนส์',
    'Close search': 'ปิดการค้นหา',
    'Instant search · Ctrl K from any page': 'ค้นหาทันที · กด Ctrl K ได้ทุกหน้า',
    'No products match “': 'ไม่พบสินค้าที่ตรงกับ “',
    'My account': 'บัญชีของฉัน',
    'Cart, ': 'ตะกร้า, ',
    ' item': ' รายการ',
    'Cart (': 'ตะกร้า (',
    /* --- script.js download panel ------------------------------- */
    'ZIP · archived': 'ZIP · เก็บถาวร',
    'This build is archived and its installer has not been uploaded yet. Choose v1.4.1 from the version menu.': 'บิลด์นี้ถูกเก็บถาวรและยังไม่อัปโหลดตัวติดตั้ง เลือก v1.4.1 จากเมนูเวอร์ชัน',
    'The first public release is archived and no longer distributed. Choose v1.2.1 from the version menu.': 'รุ่นแรกที่เปิดให้ดาวน์โหลดถูกเก็บถาวรและเลิกแจกแล้ว เลือก v1.2.1 จากเมนูเวอร์ชัน',
    '(latest)': '(ล่าสุด)',
    'Not uploaded': 'ยังไม่อัปโหลด',
    'No checksum on file': 'ไม่มีข้อมูลเช็กซัม',
    'Installer not uploaded': 'ยังไม่อัปโหลดตัวติดตั้ง',
    'SHA-256 checksum': 'เช็กซัม SHA-256',
    'No checksum on file for this version': 'ไม่มีเช็กซัมสำหรับเวอร์ชันนี้',
    'copied': 'คัดลอกแล้ว',
    'Could not copy — select the checksum manually': 'คัดลอกไม่ได้ — กรุณาเลือกเช็กซัมด้วยตัวเอง',
    'Downloading all 3 FerNode plugins': 'กำลังดาวน์โหลดปลั๊กอิน FerNode ทั้ง 3 ตัว',
    'Downloading the FerNode plugin bundle': 'กำลังดาวน์โหลดชุดปลั๊กอิน FerNode',
    /* --- SMP rank store (ranks.html) ----------------------------- */
    'SMP Ranks — FerNode Minecraft': 'ยศ SMP — FerNode Minecraft',
    'Official rank store': 'ร้านค้ายศอย่างเป็นทางการ',
    'Ranks': 'ยศ',
    'How to buy': 'วิธีซื้อ',
    'FERNODE SMP · SEASON 1': 'FERNODE SMP · ซีซัน 1',
    'A rank that follows you': 'ยศที่ติดตามคุณ',
    'across every world.': 'ไปทุกโลก',
    'Permanent ranks for the FerNode Minecraft SMP. More homes, bigger claims, a daily coin bonus and a name colour that shows in chat, tab and the scoreboard.':
      'ยศถาวรสำหรับ FerNode Minecraft SMP บ้านเพิ่มขึ้น พื้นที่ยึดใหญ่ขึ้น รับเหรียญโบนัสรายวัน และชื่อสีที่แสดงในแชท แท็บรายชื่อ และสกอร์บอร์ด',
    'Choose a rank': 'เลือกยศ',
    'Ask in Discord': 'สอบถามใน Discord',
    'Java + Bedrock': 'Java + Bedrock',
    'Permanent, one-time': 'ถาวร จ่ายครั้งเดียว',
    'Entry': 'เริ่มต้น',
    'Popular': 'ยอดนิยม',
    'Full package': 'ครบทุกอย่าง',
    'RANKS': 'ยศ',
    'Pick your rank': 'เลือกยศของคุณ',
    'Pay once. Keep the perks for as long as the current SMP season runs.':
      'จ่ายครั้งเดียว ใช้สิทธิ์ได้ตลอดซีซัน SMP ปัจจุบัน',
    'The first step up.': 'ก้าวแรกที่เหนือกว่า',
    'one-time': 'จ่ายครั้งเดียว',
    '2 homes': 'บ้าน 2 หลัง',
    '2 claim chunks': 'พื้นที่ยึด 2 ชังก์',
    '฿100 daily reward': 'รางวัลรายวัน ฿100',
    'Green name in chat': 'ชื่อสีเขียวในแชท',
    'Buy VIP': 'ซื้อ VIP',
    'Most popular': 'ยอดนิยมที่สุด',
    'Builder': 'นักสร้าง',
    'For players who build and explore.': 'สำหรับผู้เล่นที่ชอบสร้างและสำรวจ',
    '3 homes': 'บ้าน 3 หลัง',
    '4 claim chunks': 'พื้นที่ยึด 4 ชังก์',
    '฿200 daily reward': 'รางวัลรายวัน ฿200',
    'Blue name in chat': 'ชื่อสีฟ้าในแชท',
    'Buy Elite': 'ซื้อ Elite',
    'The full SMP package.': 'แพ็กเกจ SMP ครบทุกอย่าง',
    '5 homes': 'บ้าน 5 หลัง',
    '8 claim chunks': 'พื้นที่ยึด 8 ชังก์',
    '฿400 daily reward': 'รางวัลรายวัน ฿400',
    'Gold name in chat': 'ชื่อสีทองในแชท',
    'Buy Legend': 'ซื้อ Legend',
    'Ranks are permanent for the current SMP season. In-game coin prices: VIP $5,000 · Elite $25,000 · Legend $100,000. Open':
      'ยศถาวรสำหรับซีซัน SMP ปัจจุบัน ราคาในเกม: VIP $5,000 · Elite $25,000 · Legend $100,000 เปิด',
    'to buy with coins or see the same menu in-game.': 'เพื่อซื้อด้วยเหรียญหรือดูเมนูเดียวกันในเกม',
    'PAYMENT': 'การชำระเงิน',
    'Three steps. No account needed. Pay in baht, send the slip, and staff will grant the rank to your Minecraft username.':
      'สามขั้นตอน ไม่ต้องมีบัญชี จ่ายเป็นบาท ส่งสลิป แล้วทีมงานจะมอบยศให้ชื่อผู้ใช้ Minecraft ของคุณ',
    'Pay the exact amount': 'จ่ายเงินให้ตรงจำนวน',
    'Scan the PromptPay QR or transfer to': 'สแกนคิวอาร์ PromptPay หรือโอนไปที่',
    '— the account name is': '— ชื่อบัญชีคือ',
    'Send the slip': 'ส่งสลิป',
    'Open a Discord ticket with your payment slip, Minecraft username and the rank you want. Bedrock names need the dot prefix, for example':
      'เปิดตั๋วใน Discord พร้อมสลิป ชื่อผู้ใช้ Minecraft และยศที่ต้องการ ชื่อ Bedrock ต้องมีจุดนำหน้า เช่น',
    'in the username field': 'ในช่องชื่อผู้ใช้',
    'Get your rank in-game': 'รับยศในเกม',
    'Staff verify the payment and grant the rank. Delivery is usually within 24 hours. Run':
      'ทีมงานตรวจสอบการชำระเงินและมอบยศ โดยปกติภายใน 24 ชั่วโมง ใช้คำสั่ง',
    'in-game to check': 'ในเกมเพื่อตรวจสอบ',
    'Staff will never ask for your Minecraft password or account login.':
      'ทีมงานจะไม่ถามรหัสผ่าน Minecraft หรือข้อมูลเข้าสู่ระบบของคุณเด็ดขาด',
    'PromptPay details': 'รายละเอียด PromptPay',
    'PromptPay': 'พร้อมเพย์',
    'Ready': 'พร้อม',
    'The QR is static. Enter the amount in your banking app before confirming.':
      'คิวอาร์นี้เป็นแบบคงที่ กรุณากรอกจำนวนเงินในแอปธนาคารก่อนกดยืนยัน',
    'Also accepted: TrueMoney Wallet and Kasikornbank transfer. Ask in Discord for details.':
      'รับชำระทาง TrueMoney Wallet และโอนผ่านธนาคารกสิกรไทยด้วย สอบถามรายละเอียดใน Discord',
    'Open a Discord ticket': 'เปิดตั๋วใน Discord',
    'FAQ': 'คำถามที่พบบ่อย',
    'Questions': 'คำถาม',
    'Short answers before you pay. Anything else, ask in Discord.':
      'คำตอบสั้น ๆ ก่อนตัดสินใจจ่าย ถ้ามีคำถามอื่น สอบถามใน Discord',
    'Can I upgrade a rank later?': 'อัปเกรดยศภายหลังได้ไหม?',
    'Yes. Message us in Discord and we will quote the difference between your current rank and the next one.':
      'ได้ ส่งข้อความหาเราใน Discord แล้วเราจะแจ้งส่วนต่างระหว่างยศปัจจุบันกับยศถัดไป',
    'Do ranks work on Bedrock?': 'ยศใช้ได้กับ Bedrock ไหม?',
    'Yes. Ranks follow your Minecraft username. Bedrock players join through Geyser and use a dot prefix, for example':
      'ได้ ยศผูกกับชื่อผู้ใช้ Minecraft ผู้เล่น Bedrock เข้าผ่าน Geyser และใช้จุดนำหน้าชื่อ เช่น',
    'How long does delivery take?': 'ใช้เวลาส่งมอบนานแค่ไหน?',
    'Usually within 24 hours. If it takes longer, open a ticket in Discord with your order details.':
      'โดยปกติภายใน 24 ชั่วโมง หากนานกว่านั้น เปิดตั๋วใน Discord พร้อมรายละเอียดคำสั่งซื้อ',
    'Can I buy a rank with in-game coins?': 'ซื้อยศด้วยเหรียญในเกมได้ไหม?',
    'Yes. Open': 'ได้ เปิด',
    'in-game. VIP costs $5,000, Elite $25,000 and Legend $100,000.':
      'ในเกม VIP ราคา $5,000, Elite $25,000 และ Legend $100,000',
    'Are ranks refundable?': 'ยศขอคืนเงินได้ไหม?',
    'Ranks are digital goods and are non-refundable once granted. If something goes wrong, contact us in Discord and we will fix it.':
      'ยศเป็นสินค้าดิจิทัลและไม่สามารถขอคืนเงินได้หลังมอบแล้ว หากมีปัญหา ติดต่อเราใน Discord แล้วเราจะช่วยแก้ไข',
    'What happens in a new season?': 'จะเกิดอะไรขึ้นในซีซันใหม่?',
    'Ranks are permanent for the current SMP season. If we start a new season, rank owners will hear about it in Discord first.':
      'ยศถาวรสำหรับซีซัน SMP ปัจจุบัน หากเราเริ่มซีซันใหม่ เจ้าของยศจะทราบใน Discord ก่อนใคร',
    'READY?': 'พร้อมหรือยัง?',
    'Ready to pick your rank?': 'พร้อมเลือกยศของคุณหรือยัง?',
    'Join the Discord, send your slip and we will get you set up.':
      'เข้าร่วม Discord ส่งสลิป แล้วเราจะจัดการให้คุณ',
    'SMP ranks': 'ยศ SMP',
    /* --- interface keys used by nav.js --------------------------- */
    'nav.account': 'บัญชีของฉัน',
    'nav.topup': 'เติมเครดิต',
    'nav.orders': 'คำสั่งซื้อของฉัน',
    'nav.signout': 'ออกจากระบบ',
    'nav.accountmenu': 'เมนูบัญชี',
    'nav.language': 'ภาษา',
    'credit': 'เครดิตคงเหลือ',
    /* --- small bits the pages set from script -------------------- */
    'Bank': 'ธนาคาร',
    'DEMO': 'ตัวอย่าง',
    'issue': 'แจ้งปัญหา',
    'Copied': 'คัดลอกแล้ว',
    'Opening…': 'กำลังเปิด…',
    'Buying…': 'กำลังซื้อ…',
    'Sending…': 'กำลังส่ง…',
    'Top-up': 'เติมเครดิต',
    'Top up': 'เติมเครดิต',
    'The account service is offline right now.': 'ระบบบัญชีออฟไลน์อยู่ในขณะนี้',
    'Sign-in and credit top-ups need the payment service at pay.fernode.online. Try again in a moment, or order by message while it is down.': 'การเข้าสู่ระบบและการเติมเครดิตต้องใช้บริการชำระเงินที่ pay.fernode.online กรุณาลองใหม่ภายหลัง หรือสั่งซื้อทางข้อความระหว่างที่ระบบล่ม',
    'Adjustment': 'ปรับปรุงยอด',
    'PENDING': 'รอตรวจ',
    'PAID': 'ชำระแล้ว',
    'REFUNDED': 'คืนเงินแล้ว',
    'CANCELLED': 'ยกเลิกแล้ว',
    'UNKNOWN': 'ไม่ทราบ',
    'Unknown': 'ไม่ทราบ',
    'PAID · READY': 'ชำระแล้ว · พร้อมรับไลเซนส์',
    /* --- homepage SMP teaser + season panels --------------------- */
    'Play the SMP.': 'เล่น SMP',
    'Look the part.': 'อวดลุคของคุณ',
    'Season 1 is live on Java and Bedrock. Buy a rank, a cosmetic or a crate key, and staff deliver it to your username in-game.': 'Season 1 เปิดให้เล่นแล้วบน Java และ Bedrock ซื้อยศ คอสเมติก หรือกุญแจกล่องสุ่ม แล้วทีมงานจะส่งของให้ชื่อผู้เล่นของคุณในเกม',
    'Claims, homes and daily coins': 'ที่ดิน บ้าน และเหรียญรายวัน',
    'Hats · trails · auras': 'หมวก · เส้นทาง · ออร่า',
    'Delivered in-game automatically': 'ส่งในเกมอัตโนมัติ',
    'Single keys and bundles': 'กุญแจเดี่ยวและชุดรวม',
    'FerNode SMP · Season 1': 'FerNode SMP · ซีซัน 1',
    'Java + Bedrock · ranked survival': 'Java + Bedrock · เอาชีวิตรอดพร้อมยศ',
    'Season 01': 'ซีซัน 01',
    'Season 1': 'ซีซัน 1',
    'Permanent for Season 1': 'ถาวรตลอดซีซัน 1',
    'Head slot': 'ช่องหัว',
    'Movement': 'การเคลื่อนไหว',
    'Ambient': 'บรรยากาศ',
    'Chat': 'แชท',
    'Welcome': 'ต้อนรับ',

    /* --- homepage v3 (index.html + home.js) -------------------- */
    'FerNode': 'FerNode',
    'Minecraft server tools & SMP store': 'เครื่องมือเซิร์ฟเวอร์ Minecraft & ร้านค้า SMP',
    'Server Tool': 'Server Tool',
    'Store': 'ร้านค้า',
    'Download': 'ดาวน์โหลด',
    'Server Tool Pro': 'Server Tool Pro',
    'Windows 10/11': 'Windows 10/11',
    'Java 17+': 'Java 17+',
    'FREE DOWNLOAD · NO ACCOUNT REQUIRED': 'ดาวน์โหลดฟรี · ไม่ต้องมีบัญชี',
    'Interactive preview': 'ตัวอย่างแบบโต้ตอบ',
    'Servers': 'เซิร์ฟเวอร์',
    'Survival SMP': 'Survival SMP',
    'Paper 1.21.4': 'Paper 1.21.4',
    'Creative Studio': 'Creative Studio',
    'Fabric Lab': 'Fabric Lab',
    'Fabric 1.21.4': 'Fabric 1.21.4',
    'Selected server': 'เซิร์ฟเวอร์ที่เลือก',
    'Online': 'ออนไลน์',
    'Offline': 'ออฟไลน์',
    'Starting…': 'กำลังเริ่ม…',
    'Stopping…': 'กำลังหยุด…',
    'Restarting…': 'กำลังรีสตาร์ต…',
    'Start': 'เริ่ม',
    'Stop': 'หยุด',
    'Restart': 'รีสตาร์ต',
    'CPU': 'CPU',
    'Memory': 'หน่วยความจำ',
    'TPS': 'TPS',
    '3.2 / 8 GB': '3.2 / 8 GB',
    '2.1 / 6 GB': '2.1 / 6 GB',
    '1.4 / 4 GB': '1.4 / 4 GB',
    'Live tail': 'บันทึกสด',
    'Starting minecraft server version 1.21.4': 'กำลังเริ่มเซิร์ฟเวอร์ Minecraft เวอร์ชัน 1.21.4',
    'Loaded 3 FerNode plugins': 'โหลดปลั๊กอิน FerNode 3 ตัวแล้ว',
    'Loaded 4 Fabric mods': 'โหลดมอด Fabric 4 ตัวแล้ว',
    'Interactive preview · sample data': 'ตัวอย่างแบบโต้ตอบ · ข้อมูลตัวอย่าง',
    'PAPER': 'PAPER',
    'SPIGOT': 'SPIGOT',
    'BEDROCK': 'BEDROCK',
    'WINDOWS 10/11': 'WINDOWS 10/11',
    'JAVA 17+': 'JAVA 17+',
    'MODRINTH': 'MODRINTH',
    'Modrinth': 'Modrinth',
    'Minecraft 1.21.x': 'Minecraft 1.21.x',
    'Minecraft 1.20.x': 'Minecraft 1.20.x',
    'Minecraft 1.19.x': 'Minecraft 1.19.x',
    'UltraTreeFeller': 'UltraTreeFeller',
    'v1.1.0': 'v1.1.0',
    'Paper': 'Paper',
    '1.21.x': '1.21.x',
    '12.8 KB': '12.8 KB',
    'Details & commands': 'รายละเอียดและคำสั่ง',
    'Platform': 'แพลตฟอร์ม',
    'Minecraft': 'Minecraft',
    'File': 'ไฟล์',
    'Java': 'Java',
    'Activation': 'วิธีใช้งาน',
    'Hold an axe, press SHIFT five times, then break a tree. Restart the server after config changes.': 'ถือขวาน กด SHIFT ห้าครั้ง แล้วทุบต้นไม้ รีสตาร์ตเซิร์ฟเวอร์หลังแก้ไขคอนฟิก',
    '— UltraTreeFeller 1.1.0': '— UltraTreeFeller 1.1.0',
    'FerKunG Stacker': 'FerKunG Stacker',
    'v1.3.0': 'v1.3.0',
    'Paper / Spigot': 'Paper / Spigot',
    '8.0 KB': '8.0 KB',
    '1.20.x – 1.21.x': '1.20.x – 1.21.x',
    'Commands': 'คำสั่ง',
    '/fkstacker': '/fkstacker',
    '/fkstacker reload': '/fkstacker reload',
    '— FerKunG Stacker 1.3.0': '— FerKunG Stacker 1.3.0',
    'AutoRefill': 'AutoRefill',
    '6.9 KB': '6.9 KB',
    '/autorefill': '/autorefill',
    '/autorefill reload': '/autorefill reload',
    '— AutoRefill 1.1.0': '— AutoRefill 1.1.0',
    '— FerNode SMP Thai resource pack': '— แพ็กทรัพยากรภาษาไทย FerNode SMP',
    'Switch between Paper, Purpur, Fabric and Bedrock servers without juggling terminal windows. Status, players and resource use stay in one place.': 'สลับระหว่างเซิร์ฟเวอร์ Paper, Purpur, Fabric และ Bedrock โดยไม่ต้องสลับหน้าต่างเทอร์มินัล สถานะ ผู้เล่น และการใช้ทรัพยากรอยู่ในที่เดียว',
    'See what the server is doing.': 'ดูว่าเซิร์ฟเวอร์กำลังทำอะไรอยู่',
    'Live CPU and memory readings sampled from the running process, with a chart that shows what changed before a lag spike.': 'ค่าซีพียูและหน่วยความจำสดที่สุ่มจากโปรเซสที่กำลังรัน พร้อมกราฟให้เห็นว่าเกิดอะไรขึ้นก่อนแล็กกระตุก',
    'Start, stop, restart. Cleanly.': 'เริ่ม หยุด รีสตาร์ต อย่างเป็นระเบียบ',
    'Clear states and readable logs. FerNode runs the server process and keeps the console in view.': 'สถานะชัดเจนและบันทึกอ่านง่าย FerNode รันโปรเซสเซิร์ฟเวอร์และแสดงคอนโซลให้ดูตลอดเวลา',
    'A save point before you need it.': 'จุดเซฟก่อนถึงเวลาที่ต้องใช้',
    'Create a world backup from the dashboard and keep a clear list of snapshots beside your server.': 'สร้างแบ็กอัปโลกจากแดชบอร์ด และดูรายการสแนปช็อตทั้งหมดข้างเซิร์ฟเวอร์ของคุณ',
    'Install add-ons without the hunt.': 'ติดตั้งส่วนเสริมโดยไม่ต้องเสียเวลาค้นหา',
    'Search Modrinth from the app and install plugins or mods straight into the selected server.': 'ค้นหา Modrinth จากในแอป แล้วติดตั้งปลั๊กอินหรือมอดลงเซิร์ฟเวอร์ที่เลือกได้ทันที',
    'Bedrock servers and Discord alerts when you need them.': 'เซิร์ฟเวอร์ Bedrock และการแจ้งเตือน Discord เมื่อคุณต้องการ',
    'Free covers one Paper or Vanilla server. Pro removes the limits — unlimited servers, Purpur, Fabric, Bedrock servers and Discord alerts — for ฿289 one-time with an offline license.': 'รุ่นฟรีครอบคลุมเซิร์ฟเวอร์ Paper หรือ Vanilla หนึ่งตัว Pro ยกข้อจำกัดทั้งหมด — เซิร์ฟเวอร์ไม่จำกัด, Purpur, Fabric, Bedrock และการแจ้งเตือน Discord — ในราคา ฿289 จ่ายครั้งเดียวพร้อมไลเซนส์ออฟไลน์',
    'v1.4.1': 'v1.4.1',
    'SHA-256': 'SHA-256',
    '50A3E3289AE8E045EF243FE4F22375DCDF56FB82BB8948C2B402FF9732A02DA1': '50A3E3289AE8E045EF243FE4F22375DCDF56FB82BB8948C2B402FF9732A02DA1',
    '154 MB': '154 MB',
    'Windows x64': 'Windows x64',
    'Local workspace': 'พื้นที่ทำงานในเครื่อง',
    '1-minute average': 'ค่าเฉลี่ย 1 นาที',
    'Uptime': 'อัปไทม์',
    'Since last restart': 'ตั้งแต่รีสตาร์ตล่าสุด',
    'Performance': 'ประสิทธิภาพ',
    'CPU and memory over time': 'CPU และหน่วยความจำตามเวลา',
    '1H': '1 ชม.',
    '6H': '6 ชม.',
    '24H': '24 ชม.',
    'Server offline': 'เซิร์ฟเวอร์ออฟไลน์',
    'Start it to collect metrics.': 'เริ่มเซิร์ฟเวอร์เพื่อเก็บค่าสถิติ',
    'Server starting': 'เซิร์ฟเวอร์กำลังเริ่ม',
    'Metrics resume when it is online.': 'ค่าสถิติจะกลับมาเมื่อเซิร์ฟเวอร์ออนไลน์',
    'Server stopping': 'เซิร์ฟเวอร์กำลังหยุด',
    'Metrics pause while it shuts down.': 'ค่าสถิติหยุดชั่วคราวระหว่างปิดเซิร์ฟเวอร์',
    'Server restarting': 'เซิร์ฟเวอร์กำลังรีสตาร์ต',
    'Metrics resume when it is back.': 'ค่าสถิติจะกลับมาเมื่อเซิร์ฟเวอร์กลับมาออนไลน์',
    'Now': 'ตอนนี้',
    'Latest backup': 'แบ็กอัปล่าสุด',
    'Survival-SMP-2026-12-18-1242': 'Survival-SMP-2026-12-18-1242',
    '412 MB · 2026-12-18 12:42': '412 MB · 2026-12-18 12:42',
    'View backups': 'ดูแบ็กอัป',
    'Recent activity': 'กิจกรรมล่าสุด',
    'Live console': 'คอนโซลสด',
    'Send a command to the selected server and see the response here.': 'ส่งคำสั่งไปยังเซิร์ฟเวอร์ที่เลือก แล้วดูผลลัพธ์ได้ที่นี่',
    'Console command': 'คำสั่งคอนโซล',
    'Send': 'ส่ง',
    'Try': 'ลอง',
    'help': 'help',
    'list': 'list',
    'tps': 'tps',
    'save-all': 'save-all',
    'World backups': 'แบ็กอัปโลก',
    'Snapshots of the world folder, listed per server.': 'สแนปช็อตของโฟลเดอร์โลก แสดงแยกตามเซิร์ฟเวอร์',
    'Create backup': 'สร้างแบ็กอัป',
    'Search and install plugins or mods without leaving FerNode.': 'ค้นหาและติดตั้งปลั๊กอินหรือมอดได้โดยไม่ต้องออกจาก FerNode',
    'Search Modrinth add-ons': 'ค้นหาส่วนเสริม Modrinth',
    'No add-ons match that search.': 'ไม่พบส่วนเสริมที่ตรงกับคำค้น',
    'Try a shorter name or clear the search to see every add-on.': 'ลองใช้ชื่อสั้นลงหรือล้างคำค้นเพื่อดูส่วนเสริมทั้งหมด',
    'Clear search': 'ล้างคำค้น',
    'Interactive preview with sample data. The desktop app connects to your own servers.': 'ตัวอย่างแบบโต้ตอบด้วยข้อมูลตัวอย่าง แอปเดสก์ท็อปจะเชื่อมต่อกับเซิร์ฟเวอร์ของคุณเอง',
    '04 / FerNode SMP': '04 / FerNode SMP',
    '01 · Ranks': '01 · ยศ',
    'VIP · Elite · Legend': 'VIP · Elite · Legend',
    '05 / From the community': '05 / จากคอมมูนิตี้',
    'Sunset Plains': 'ทุ่งพระอาทิตย์ตก',
    'Night Village': 'หมู่บ้านยามค่ำ',
    'Dusk Castle': 'ปราสาทยามพลบ',
    'Cherry Grove': 'ป่าซากุระ',
    'Adventure · Overworld': 'ผจญภัย · โอเวอร์เวิลด์',
    'Mountain Lake': 'ทะเลสาบภูเขา',
    'Nether Lava': 'ลาวาเนเธอร์',
    'Dimension · The Nether': 'มิติ · เนเธอร์',
    '06 / Guides': '06 / คู่มือ',
    '07 / Good to know': '07 / เรื่องน่ารู้',
    'FERNODE': 'FERNODE',
    'GitHub': 'GitHub',
    'Pro': 'Pro',
    'Resources': 'แหล่งข้อมูล',
    'GitHub repository': 'รีโป GitHub',
    'Discord': 'Discord',
    'Built for Java + Bedrock servers': 'สร้างมาเพื่อเซิร์ฟเวอร์ Java + Bedrock',
    'JavaScript is off. Direct downloads still work, but the version picker and plugin filters need JavaScript.': 'ปิดใช้งาน JavaScript อยู่ ดาวน์โหลดโดยตรงยังใช้ได้ แต่ตัวเลือกเวอร์ชันและตัวกรองปลั๊กอินต้องใช้ JavaScript',
    'Primary': 'หลัก',
    'Mobile navigation': 'เมนูนำทางบนมือถือ',
    'Compatibility': 'ความเข้ากันได้',
    'FerNode app preview': 'ตัวอย่างแอป FerNode',
    'Preview servers': 'เซิร์ฟเวอร์ตัวอย่าง',
    'Server controls': 'ปุ่มควบคุมเซิร์ฟเวอร์',
    'Server views': 'มุมมองเซิร์ฟเวอร์',
    'Chart time range': 'ช่วงเวลาของกราฟ',
    'CPU and memory usage chart': 'กราฟการใช้งาน CPU และหน่วยความจำ',
    'Server console output': 'ผลลัพธ์คอนโซลเซิร์ฟเวอร์',
    'Type a command — try help or tps': 'พิมพ์คำสั่ง — ลอง help หรือ tps',
    'Start the server to run commands': 'เริ่มเซิร์ฟเวอร์เพื่อส่งคำสั่ง',
    'Search add-ons': 'ค้นหาส่วนเสริม',
    'Voxel cherry grove with pink trees in soft daylight': 'ป่าซากุระแบบ voxel ต้นไม้สีชมพูใต้แสงนุ่ม ๆ',
    'Voxel mountain lake reflecting snowy peaks': 'ทะเลสาบภูเขาแบบ voxel สะท้อนยอดเขาหิมะ',
    'Voxel Nether landscape with glowing lava and a portal': 'ทิวทัศน์เนเธอร์แบบ voxel ลาวาเรืองแสงและพอร์ทัล',
    'Stopping the server': 'กำลังหยุดเซิร์ฟเวอร์',
    'Saving worlds': 'กำลังบันทึกโลก',
    'Server stopped.': 'หยุดเซิร์ฟเวอร์แล้ว',
    'No backups yet': 'ยังไม่มีแบ็กอัป',
    'Create your first snapshot above': 'สร้างสแนปช็อตแรกด้านบน',
    'Backup created': 'สร้างแบ็กอัปแล้ว',
    'Player joined': 'ผู้เล่นเข้ามา',
    'Command run': 'รันคำสั่ง',
    'Server started': 'เริ่มเซิร์ฟเวอร์แล้ว',
    'Server stopped': 'หยุดเซิร์ฟเวอร์แล้ว',
    'Server restarted': 'รีสตาร์ตเซิร์ฟเวอร์แล้ว',
    'Add-on installed': 'ติดตั้งส่วนเสริมแล้ว',
    'World saved': 'บันทึกโลกแล้ว',
    'Message broadcast': 'ประกาศข้อความ',
    'Fresh process': 'โปรเซสใหม่',
    'Creating backup…': 'กำลังสร้างแบ็กอัป…',
    'Snapshot in progress': 'กำลังสร้างสแนปช็อต',
    'Latest': 'ล่าสุด',
    'Auto': 'อัตโนมัติ',
    'Manual': 'ด้วยมือ',
    'New': 'ใหม่',
    'Pending': 'รอดำเนินการ',
    'Install': 'ติดตั้ง',
    'Installing…': 'กำลังติดตั้ง…',
    'Installed': 'ติดตั้งแล้ว',
    'EssentialsX': 'EssentialsX',
    'LuckPerms': 'LuckPerms',
    'WorldEdit': 'WorldEdit',
    'Chunky': 'Chunky',
    'spark': 'spark',
    'Fabric API': 'Fabric API',
    'FerNode console — available commands:': 'คอนโซล FerNode — คำสั่งที่ใช้ได้:',
    'help · list · tps · save-all · backup · modrinth · say <message> · stop': 'help · list · tps · save-all · backup · modrinth · say <ข้อความ> · stop',
    'Saving the game (this may take a moment!)': 'กำลังบันทึกเกม (อาจใช้เวลาสักครู่!)',
    'Saved the game': 'บันทึกเกมแล้ว',
    'Creating a world backup…': 'กำลังสร้างแบ็กอัปโลก…',
    'Opening Modrinth add-on search…': 'กำลังเปิดค้นหาส่วนเสริม Modrinth…',
    'Usage: say <message>': 'วิธีใช้: say <ข้อความ>',
    'Stopping the server…': 'กำลังหยุดเซิร์ฟเวอร์…',
    'SHA-256 checksum copied': 'คัดลอกเช็กซัม SHA-256 แล้ว',
  };

  /* ------------------------------------------------------------ patterns
     A few labels are assembled in JavaScript (price, dates, statuses), so
     the exact dictionary cannot match them. These rules run only when the
     language is Thai and only after an exact lookup has failed. */

  var RULES = [
    [/^(.*) · placed (.*) · paid (.*)$/, '$1 · สั่งเมื่อ $2 · ชำระเมื่อ $3'],
    [/^(.*) · placed (.*)$/, '$1 · สั่งเมื่อ $2'],
    [/^Requested (.*) · reviewed (.*)$/, 'ขอเมื่อ $1 · ตรวจเมื่อ $2'],
    [/^Requested (.*)$/, 'ขอเมื่อ $1'],
    [/^Seller note: (.*)$/, 'หมายเหตุผู้ขาย: $1'],
    [/^Slip: (.*)$/, 'สลิป: $1'],
    [/^Buy for (.*)$/, 'ซื้อในราคา $1'],
    [/^Need (.*) more$/, 'ต้องใช้ $1 เพิ่ม'],
    [/^Preview of (.*)$/, 'ตัวอย่างไฟล์ $1'],
    [/^(.*) · ready to upload$/, '$1 · พร้อมอัปโหลด'],
    [/^(.*) · balance (.*)$/, '$1 · คงเหลือ $2'],
    [/^Bank transfer · (.*)$/, 'โอนผ่านธนาคาร · $1'],
    [/^Top-up · (.*)$/, 'เติมเครดิต · $1'],
    [/^Request failed \((\d+)\)\.?$/, 'คำขอล้มเหลว ($1)'],
    [/^Cart \((\d+)\)$/, 'ตะกร้า ($1)'],
    [/^Cart, (\d+) items?$/, 'ตะกร้า, $1 รายการ'],
    [/^(\d+) items?$/, '$1 รายการ'],
    [/^Signed in as (.*)$/, 'เข้าสู่ระบบในชื่อ $1'],
    [/^Use (.*) credit for (.*)\? Credit cannot be withdrawn or moved to another account\.$/, 'ใช้ $1 เครดิตซื้อ $2? เครดิตถอนออกหรือโอนไปบัญชีอื่นไม่ได้'],
    [/^Showing (\d+) of (\d+) plugins$/, 'แสดง $1 จาก $2 ปลั๊กอิน'],
    [/^Credit (.*)$/, 'เครดิต $1'],
    [/^Buy (.*)$/, 'ซื้อ $1'],
    [/^Pay (.*) with credit$/, 'จ่าย $1 ด้วยเครดิต'],
    [/^Your credit: (.*) · after purchase: (.*)$/, 'เครดิตของคุณ: $1 · หลังซื้อ: $2'],
    [/^Bought! (.*) is queued for (.*)\. It arrives in-game within about 30 seconds — run \/cosmetics to equip it\.$/, 'ซื้อแล้ว! $1 ถูกคิวให้ $2 ของจะเข้าเกมภายในประมาณ 30 วินาที — ใช้ /cosmetics เพื่อสวมใส่'],
    [/^Hat · (.*)$/, 'หมวก · $1'],
    [/^Trail · (.*)$/, 'เทรล · $1'],
    [/^Chat prefix · (.*)$/, 'คำนำหน้าแชท · $1'],
    [/^Join message · (.*)$/, 'ข้อความเข้า · $1'],
    [/^Server stopped · (.*)$/, 'หยุดเซิร์ฟเวอร์แล้ว · $1'],
    [/^Server started · (.*)$/, 'เริ่มเซิร์ฟเวอร์แล้ว · $1'],
    [/^Server restarted · (.*)$/, 'รีสตาร์ตเซิร์ฟเวอร์แล้ว · $1'],
    [/^Starting (.*)…$/, 'กำลังเริ่ม $1…'],
    [/^Restarting (.*)…$/, 'กำลังรีสตาร์ต $1…'],
    [/^Stopping (.*)…$/, 'กำลังหยุด $1…'],
    [/^Backup created · (.*)$/, 'สร้างแบ็กอัปแล้ว · $1'],
    [/^Installed (.*) to plugins\/$/, 'ติดตั้ง $1 ลงโฟลเดอร์ plugins/ แล้ว'],
    [/^Installed (.*)$/, 'ติดตั้ง $1 แล้ว'],
    [/^Backup · (\d{2}:\d{2})$/, 'แบ็กอัป · $1'],
    [/^(\d+) running$/, 'รันอยู่ $1'],
    [/^(\d+) total$/, 'ทั้งหมด $1'],
    [/^(\d+) \/ (\d+) players$/, 'ผู้เล่น $1 / $2'],
    [/^(\d+) players$/, 'ผู้เล่น $1 คน'],
    [/^(.+) · Java 21 · Port (\d+)$/, '$1 · Java 21 · พอร์ต $2'],
    [/^Java 21 · Port (\d+)$/, 'Java 21 · พอร์ต $1'],
    [/^(\d+)h (\d+)m$/, '$1 ชม. $2 น.'],
    [/^(\d+)m$/, '$1 นาที'],
    [/^−(\d+)m$/, '−$1 นาที'],
    [/^−(\d+)h$/, '−$1 ชม.'],
    [/^There are (\d+) of a max of (\d+) players online: ?(.*)$/, 'มีผู้เล่นออนไลน์ $1 จากสูงสุด $2 คน: $3'],
    [/^TPS from last 1m, 5m, 15m: (.*)$/, 'TPS ล่าสุด 1 นาที, 5 นาที, 15 นาที: $1'],
    [/^Unknown command "(.*)"\. Type "help" for a list of commands\.$/, 'ไม่รู้จักคำสั่ง "$1" พิมพ์ "help" เพื่อดูรายการคำสั่ง'],
    [/^Done \(([\d.]+)s\)! For help, type "help"$/, 'เสร็จสิ้น ($1s)! พิมพ์ "help" เพื่อขอความช่วยเหลือ'],
    [/^(.+) joined the game$/, '$1 เข้าร่วมเกม'],
    [/^Saved the world to (.*)$/, 'บันทึกโลกเป็น $1'],
    [/^\[Server\] (.*)$/, '[เซิร์ฟเวอร์] $1'],
    [/^Plugin · (\S+) · (\S+) downloads$/, 'ปลั๊กอิน · $1 · ดาวน์โหลด $2'],
    [/^Mod · (\S+) · (\S+) downloads$/, 'มอด · $1 · ดาวน์โหลด $2'],
    [/^v([\d.]+) \(latest\)$/, 'v$1 (ล่าสุด)'],
    [/^v([\d.]+) \(archived\)$/, 'v$1 (เก็บถาวร)'],
    [/^v([\d.]+) is not uploaded yet$/, 'v$1 ยังไม่ได้อัปโหลด'],
    [/^Starting download · FerNode (v[\d.]+)$/, 'เริ่มดาวน์โหลด · FerNode $1'],
    [/^Downloading (.+)$/, 'กำลังดาวน์โหลด $1'],
    [/^(.+) copied$/, 'คัดลอก $1 แล้ว']
  ];

  /* ------------------------------------------------------------ state */

  var originalText = new WeakMap();
  var lastWritten = new WeakMap();
  var attrState = new WeakMap();
  var titleOriginal = null;
  var current = 'en';
  var started = false;
  var observer = null;

  function normalise(value) {
    return String(value).replace(/[\s\u00a0]+/g, ' ').trim();
  }

  function lookup(text) {
    var key = normalise(text);
    if (!key) return null;
    return Object.prototype.hasOwnProperty.call(DICT, key) ? DICT[key] : null;
  }

  function translateValue(text) {
    var exact = lookup(text);
    if (exact !== null) return exact;
    var key = normalise(text);
    if (!key) return null;
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(key)) return key.replace(RULES[i][0], RULES[i][1]);
    }
    return null;
  }

  function storedLang() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return value === 'th' || value === 'en' ? value : null;
    } catch (error) {
      return null;
    }
  }

  function detectLang() {
    var forced = window.FER_PAGE_LANG;
    if (forced === 'th' || forced === 'en') return forced;
    var saved = storedLang();
    if (saved) return saved;
    var tag = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return tag.indexOf('th') === 0 ? 'th' : 'en';
  }

  /* Pages that ship a real translation of their own (guides/th/) point
     FER_LANG_URLS at the counterpart page, so the switch navigates
     instead of swapping strings in place. */
  function langUrl(code) {
    var map = window.FER_LANG_URLS;
    if (!map || typeof map !== 'object') return null;
    var url = map[code];
    return typeof url === 'string' && url ? url : null;
  }

  /* ------------------------------------------------------------ text nodes */

  function translateTextNode(node) {
    var parent = node.parentNode;
    if (!parent) return;
    if (SKIP_TAGS[parent.nodeName]) return;

    var value = node.nodeValue;
    if (!value || !/\S/.test(value)) return;

    var last = lastWritten.get(node);
    var original;
    if (last !== undefined && last !== value) {
      // Something else rewrote this node — treat the new text as the source.
      original = value;
      originalText.set(node, original);
    } else if (originalText.has(node)) {
      original = originalText.get(node);
    } else {
      original = value;
      originalText.set(node, original);
    }

    var next = original;
    if (current === 'th') {
      var hit = translateValue(original);
      if (hit !== null) next = hit;
    }

    if (next !== value) node.nodeValue = next;
    lastWritten.set(node, next);
  }

  /* ------------------------------------------------------------ attributes */

  function translateAttributes(element) {
    if (!element || element.nodeType !== 1) return;
    var store = attrState.get(element);
    if (!store) {
      store = {};
      attrState.set(element, store);
    }

    for (var i = 0; i < ATTRS.length; i++) {
      var name = ATTRS[i];
      if (!element.hasAttribute(name)) continue;

      var value = element.getAttribute(name);
      var entry = store[name];

      if (!entry) {
        entry = { original: value, last: value };
        store[name] = entry;
      } else if (entry.last !== value) {
        entry.original = value;
      }

      var next = entry.original;
      if (current === 'th') {
        var hit = translateValue(entry.original);
        if (hit !== null) next = hit;
      }

      if (next !== value) element.setAttribute(name, next);
      entry.last = next;
    }
  }

  /* ------------------------------------------------------------ tree */

  function translateTree(root) {
    if (!root) return;

    if (root.nodeType === 3) {
      translateTextNode(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;

    if (root.nodeType === 1) translateAttributes(root);

    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node = walker.nextNode();
    while (node) {
      translateTextNode(node);
      node = walker.nextNode();
    }

    if (root.querySelectorAll) {
      var elements = root.querySelectorAll('[placeholder],[aria-label],[title],[alt]');
      for (var i = 0; i < elements.length; i++) translateAttributes(elements[i]);
    }
  }

  function translateTitle() {
    if (titleOriginal === null) titleOriginal = document.title;
    if (!titleOriginal) return;
    var next = titleOriginal;
    if (current === 'th') {
      var hit = translateValue(titleOriginal);
      if (hit !== null) next = hit;
    }
    if (document.title !== next) document.title = next;
  }

  /* ------------------------------------------------------------ api */

  function lang() {
    return current;
  }

  function t(key, fallback) {
    var value = Object.prototype.hasOwnProperty.call(DICT, key) ? DICT[key] : undefined;
    if (value === undefined) return fallback === undefined ? key : fallback;
    if (current === 'en') return fallback === undefined ? key : fallback;
    return value;
  }

  function refresh() {
    translateTree(document.body);
    translateTitle();
  }

  function setLang(code) {
    var next = code === 'th' ? 'th' : 'en';
    var url = langUrl(next);
    if (url) {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch (error) {
        /* private mode — the destination page decides for itself */
      }
      if (current !== next) window.location.href = url;
      return;
    }
    current = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch (error) {
      /* private mode — the switch still works for this page view */
    }
    document.documentElement.setAttribute('lang', next);
    document.documentElement.classList.toggle('lang-th', next === 'th');
    refresh();
    document.dispatchEvent(new CustomEvent('fernode:langchange', { detail: { lang: next } }));
  }

  /* ------------------------------------------------------------ boot */

  function start() {
    if (started) return;
    started = true;
    current = detectLang();
    if (window.FER_PAGE_LANG === 'th' || window.FER_PAGE_LANG === 'en') {
      try {
        window.localStorage.setItem(STORAGE_KEY, current);
      } catch (error) {
        /* private mode — the page still renders in its own language */
      }
    }
    document.documentElement.setAttribute('lang', current);
    document.documentElement.classList.toggle('lang-th', current === 'th');
    refresh();

    observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var record = records[i];
        if (record.type === 'childList') {
          for (var j = 0; j < record.addedNodes.length; j++) {
            var added = record.addedNodes[j];
            if (added.nodeType === 3) translateTextNode(added);
            else if (added.nodeType === 1) translateTree(added);
          }
        } else if (record.type === 'characterData') {
          translateTextNode(record.target);
        } else if (record.type === 'attributes') {
          translateAttributes(record.target);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS
    });

    // window.confirm() is the one message the DOM walk cannot reach.
    if (!window.__ferI18nConfirm && typeof window.confirm === 'function') {
      var nativeConfirm = window.confirm;
      window.confirm = function (message) {
        var text = String(message);
        if (current === 'th') {
          var hit = translateValue(text);
          if (hit !== null) text = hit;
        }
        return nativeConfirm.call(window, text);
      };
      window.__ferI18nConfirm = true;
    }
  }

  window.FerI18n = {
    t: t,
    lang: lang,
    setLang: setLang,
    refresh: refresh,
    has: function (key) {
      return Object.prototype.hasOwnProperty.call(DICT, key);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
