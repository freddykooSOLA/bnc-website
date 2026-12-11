import type { Lang } from '@/types';

/** 商店與活動頁的固定文案。導航仍走現有三語站。 */
export const SECTION_COPY: Record<Lang, {
  shop: string;
  events: string;
  cart: string;
  pricePending: string;
  stockUnset: string;
  sampleBanner: string;
  addToCart: string;
  size: string;
  color: string;
  teamName: string;
  teamNameHint: string;
  qty: string;
  emptyCart: string;
  checkout: string;
  continueShop: string;
  checkoutTitle: string;
  mockPay: string;
  name: string;
  phone: string;
  email: string;
  note: string;
  placeOrder: string;
  orderTitle: string;
  orderMock: string;
  eventsBanner: string;
  registerBy: string;
  registrationClosed: string;
  spotsRemaining: (remaining: number) => string;
  eventFull: string;
  register: string;
  team: string;
  ticketTitle: string;
  ticketHint: string;
  ref: string;
  checkinTitle: string;
  checkinHint: string;
  lookup: string;
  scan: string;
  scanUnsupported: string;
  markIn: string;
  checkedIn: string;
  notChecked: string;
  noRegistrations: string;
  homeShop: string;
  homeEvents: string;
  homeShopBody: string;
  homeEventsBody: string;
  allCategories: string;
  view: string;
  back: string;
  required: string;
  contactOptional: string;
  offerUsed: string;
  teamOptional: string;
  needsJersey: string;
  needsJerseyNo: string;
  sessionNote: string;
  eventTimeRange: (start: string, end: string) => string;
  eventPaymentTitle: string;
  eventPaymentIntro: string;
  eventPaymentFps: string;
  eventPaymentAlipay: string;
  eventPaymentAccount: string;
  eventPaymentPayee: string;
  eventPaymentReceipt: string;
  eventPaymentWhatsApp: string;
}> = {
  'zh-hk': {
    shop: '商城',
    events: '活動',
    cart: '購物車',
    pricePending: '建議售價待確認',
    stockUnset: '庫存未設定',
    sampleBanner: '以下是示例商品，方便先看分類、規格與結帳版面。照片、貨號、庫存及最終售價都尚未確認，亦未連接任何支付。',
    addToCart: '加入購物車',
    size: '尺碼',
    color: '顏色',
    teamName: '隊名（可選）',
    teamNameHint: '只會印在這張示例訂單上，不會送去製作。',
    qty: '數量',
    emptyCart: '購物車是空的。',
    checkout: '前往結帳',
    continueShop: '繼續選購',
    checkoutTitle: '結帳',
    mockPay: '送出後不會自動扣款。請用 FPS 90944252 付訂單金額，再把入數收據經 WhatsApp 發來核對。',
    name: '姓名',
    phone: '電話',
    email: '電郵（可選）',
    note: '備註（可選）',
    placeOrder: '送出訂單',
    orderTitle: '訂單',
    orderMock: '訂單已記下，尚未收款。請用下面的 FPS 付款，並把收據發來。',
    eventsBanner: '以下是示例活動，用來先跑通報名與簽到。日期、場地、費用及名額都待確認，並非正式賽程。正式賽程仍在「比賽」頁。',
    registerBy: '報名截止',
    registrationClosed: '報名已截止',
    spotsRemaining: (remaining) => `餘額 ${remaining}`,
    eventFull: '已額滿',
    register: '報名',
    team: '球隊名稱',
    teamOptional: '隊名（可選）',
    needsJersey: '是否需要球衣（可選）',
    needsJerseyNo: '不需要',
    sessionNote: '場次備註',
    eventTimeRange: (start, end) => `${start} – ${end}`,
    eventPaymentTitle: '付款指示',
    eventPaymentIntro: '請按本頁所示費用，以 FPS 轉數快付款。',
    eventPaymentFps: 'FPS 轉數快：90944252',
    eventPaymentAlipay: 'Alipay 香港：收款號碼 852 90944252',
    eventPaymentAccount: '收款號碼：90944252',
    eventPaymentPayee: '收款人：K*L*L*',
    eventPaymentReceipt: '完成付款後，請把入數收據經 WhatsApp 發送給我們，以便核對。',
    eventPaymentWhatsApp: '以 WhatsApp 發送收據',
    ticketTitle: '報名確認',
    ticketHint: '請保存參考編號或二維碼。工作人員可在後台掃碼或手動輸入此編號簽到。',
    ref: '參考編號',
    checkinTitle: '活動簽到',
    checkinHint: '輸入參考編號、姓名或球隊，或用支援的瀏覽器鏡頭掃描報名二維碼。',
    lookup: '查找',
    scan: '開啟鏡頭掃碼',
    scanUnsupported: '此瀏覽器不支援鏡頭掃碼，請改用手動輸入。',
    markIn: '標記已簽到',
    checkedIn: '已簽到',
    notChecked: '未簽到',
    noRegistrations: '未找到報名紀錄。',
    homeShop: '運動用品商店',
    homeEvents: '活動報名',
    homeShopBody: '運動服、團體服與運動用品示例貨架。售價待確認。',
    homeEventsBody: '報名後取得參考編號，工作人員可簽到。目前為示例活動。',
    allCategories: '全部分類',
    view: '查看',
    back: '返回',
    required: '請填寫必填欄位。',
    contactOptional: '電郵如有填寫，只用於這張紀錄。',
    offerUsed: '這個優惠每個電話號碼只可用一次。',
  },
  'zh-cn': {
    shop: '商城',
    events: '活动',
    cart: '购物车',
    pricePending: '建议售价待确认',
    stockUnset: '库存未设定',
    sampleBanner: '以下是示例商品，方便先看分类、规格与结账版面。照片、货号、库存及最终售价都尚未确认，亦未连接任何支付。',
    addToCart: '加入购物车',
    size: '尺码',
    color: '颜色',
    teamName: '队名（可选）',
    teamNameHint: '只会记在这张示例订单上，不会送去制作。',
    qty: '数量',
    emptyCart: '购物车是空的。',
    checkout: '前往结账',
    continueShop: '继续选购',
    checkoutTitle: '结账',
    mockPay: '送出后不会自动扣款。请用 FPS 90944252 付订单金额，再把入数收据经 WhatsApp 发来核对。',
    name: '姓名',
    phone: '电话',
    email: '邮箱（可选）',
    note: '备注（可选）',
    placeOrder: '送出订单',
    orderTitle: '订单',
    orderMock: '订单已记下，尚未收款。请用下面的 FPS 付款，并把收据发来。',
    eventsBanner: '以下是示例活动，用来先跑通报名与签到。日期、场地、费用及名额都待确认，并非正式赛程。正式赛程仍在「比赛」页。',
    registerBy: '报名截止',
    registrationClosed: '报名已截止',
    spotsRemaining: (remaining) => `余额 ${remaining}`,
    eventFull: '已额满',
    register: '报名',
    team: '球队名称',
    teamOptional: '队名（可选）',
    needsJersey: '是否需要球衣（可选）',
    needsJerseyNo: '不需要',
    sessionNote: '场次备注',
    eventTimeRange: (start, end) => `${start} – ${end}`,
    eventPaymentTitle: '付款指示',
    eventPaymentIntro: '请按本页所示费用，以 FPS 转数快付款。',
    eventPaymentFps: 'FPS 转数快：90944252',
    eventPaymentAlipay: 'Alipay 香港：收款号码 852 90944252',
    eventPaymentAccount: '收款号码：90944252',
    eventPaymentPayee: '收款人：K*L*L*',
    eventPaymentReceipt: '完成付款后，请把入数收据经 WhatsApp 发送给我们，以便核对。',
    eventPaymentWhatsApp: '以 WhatsApp 发送收据',
    ticketTitle: '报名确认',
    ticketHint: '请保存参考编号或二维码。工作人员可在后台扫码或手动输入此编号签到。',
    ref: '参考编号',
    checkinTitle: '活动签到',
    checkinHint: '输入参考编号、姓名或球队，或用支持的浏览器镜头扫描报名二维码。',
    lookup: '查找',
    scan: '开启镜头扫码',
    scanUnsupported: '此浏览器不支持镜头扫码，请改用手动输入。',
    markIn: '标记已签到',
    checkedIn: '已签到',
    notChecked: '未签到',
    noRegistrations: '未找到报名纪录。',
    homeShop: '运动用品商店',
    homeEvents: '活动报名',
    homeShopBody: '运动服、团体服与运动用品示例货架。售价待确认。',
    homeEventsBody: '报名后取得参考编号，工作人员可签到。目前为示例活动。',
    allCategories: '全部分类',
    view: '查看',
    back: '返回',
    required: '请填写必填栏位。',
    contactOptional: '邮箱如有填写，只用于这张纪录。',
    offerUsed: '这个优惠每个电话号码只可用一次。',
  },
  en: {
    shop: 'Shop',
    events: 'Events',
    cart: 'Cart',
    pricePending: 'Suggested price to be confirmed',
    stockUnset: 'Stock not set',
    sampleBanner: 'These are sample products so the catalogue, options, and checkout layout can be reviewed. Photos, SKUs, stock, and final prices are not confirmed, and no payment provider is connected.',
    addToCart: 'Add to cart',
    size: 'Size',
    color: 'Colour',
    teamName: 'Team name (optional)',
    teamNameHint: 'Saved on this sample order only. Nothing is sent to production.',
    qty: 'Qty',
    emptyCart: 'Your cart is empty.',
    checkout: 'Checkout',
    continueShop: 'Continue shopping',
    checkoutTitle: 'Checkout',
    mockPay: 'Submitting does not charge a card. Pay the order total by FPS to 90944252, then send the receipt on WhatsApp.',
    name: 'Name',
    phone: 'Phone',
    email: 'Email (optional)',
    note: 'Note (optional)',
    placeOrder: 'Place order',
    orderTitle: 'Order',
    orderMock: 'The order is saved and not yet paid. Pay by FPS below and send the receipt.',
    eventsBanner: 'These sample activities exercise registration and check-in. Dates, venues, fees, and capacity are not confirmed and are not the official schedule. Live fixtures stay on the Matches page.',
    registerBy: 'Registration closes',
    registrationClosed: 'Registration closed',
    spotsRemaining: (remaining) => `${remaining} spots left`,
    eventFull: 'Full',
    register: 'Register',
    team: 'Team name',
    teamOptional: 'Team name (optional)',
    needsJersey: 'Need a jersey? (optional)',
    needsJerseyNo: 'No jersey needed',
    sessionNote: 'Session notes',
    eventTimeRange: (start, end) => `${start} – ${end}`,
    eventPaymentTitle: 'Payment instructions',
    eventPaymentIntro: 'Pay the fee shown on this page by FPS.',
    eventPaymentFps: 'FPS: 90944252',
    eventPaymentAlipay: 'Alipay HK: pay to 852 90944252',
    eventPaymentAccount: 'FPS number: 90944252',
    eventPaymentPayee: 'Payee: K*L*L*',
    eventPaymentReceipt: 'After paying, please send your transfer receipt on WhatsApp so we can match your registration.',
    eventPaymentWhatsApp: 'Send receipt on WhatsApp',
    ticketTitle: 'Registration confirmed',
    ticketHint: 'Keep the reference or QR code. Staff can scan it or type the reference in the admin check-in desk.',
    ref: 'Reference',
    checkinTitle: 'Event check-in',
    checkinHint: 'Search by reference, name, or team, or scan the registration QR with a browser that supports the camera barcode detector.',
    lookup: 'Search',
    scan: 'Scan with camera',
    scanUnsupported: 'This browser cannot scan with the camera. Enter the reference instead.',
    markIn: 'Mark checked in',
    checkedIn: 'Checked in',
    notChecked: 'Not checked in',
    noRegistrations: 'No registration found.',
    homeShop: 'Sports shop',
    homeEvents: 'Event registration',
    homeShopBody: 'Sample sportswear, team kit, and equipment. Prices are not final.',
    homeEventsBody: 'Register to get a reference staff can check in. Activities shown are samples.',
    allCategories: 'All categories',
    view: 'View',
    back: 'Back',
    required: 'Please fill in the required fields.',
    contactOptional: 'If you add an email, it is stored only on this record.',
    offerUsed: 'This offer can be used once per phone number.',
  },
};
