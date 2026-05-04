// ─── Mock Data for Allincrew SNS Intelligence ───

export const brands = [
  { id: '29cm',    name: '29CM',        handle: '@29cm_official',  platform: 'Instagram', followers: 412000, following: 312, posts: 2840, er: 3.2, growth: 2.1, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=29CM&backgroundColor=8B1A1A' },
  { id: 'wconcept',name: 'W컨셉',       handle: '@wconcept_kr',    platform: 'Instagram', followers: 387000, following: 218, posts: 3120, er: 2.8, growth: 1.4, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=WC&backgroundColor=444' },
  { id: 'musinsa', name: '무신사',       handle: '@musinsa_official',platform:'Instagram', followers: 1820000,following: 420, posts: 8900, er: 2.1, growth: 3.8, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=MS&backgroundColor=222' },
  { id: 'thebarnet',name:'더바넷',       handle: '@thebarnet_kr',   platform: 'Instagram', followers: 98000,  following: 145, posts: 760,  er: 4.7, growth: 5.2, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=TB&backgroundColor=666' },
  { id: 'allincrew',name:'Allincrew',   handle: '@allincrew_kr',   platform: 'Instagram', followers: 62000,  following: 198, posts: 541,  er: 5.1, growth: 7.3, avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=AC&backgroundColor=8B1A1A', isOwn: true },
];

export const monthlyFollowerData = [
  { month: 'Jan', allincrew: 45000, musinsa: 1650000, wconcept: 360000, cm29: 380000, thebarnet: 78000 },
  { month: 'Feb', allincrew: 48000, musinsa: 1690000, wconcept: 365000, cm29: 385000, thebarnet: 82000 },
  { month: 'Mar', allincrew: 51000, musinsa: 1720000, wconcept: 370000, cm29: 390000, thebarnet: 86000 },
  { month: 'Apr', allincrew: 54000, musinsa: 1760000, wconcept: 375000, cm29: 397000, thebarnet: 90000 },
  { month: 'May', allincrew: 57000, musinsa: 1790000, wconcept: 380000, cm29: 403000, thebarnet: 93000 },
  { month: 'Jun', allincrew: 62000, musinsa: 1820000, wconcept: 387000, cm29: 412000, thebarnet: 98000 },
];

export const engagementData = [
  { month: 'Jan', allincrew: 4.8, musinsa: 1.9, wconcept: 2.5, cm29: 2.9, thebarnet: 4.2 },
  { month: 'Feb', allincrew: 5.0, musinsa: 2.0, wconcept: 2.6, cm29: 3.0, thebarnet: 4.3 },
  { month: 'Mar', allincrew: 4.9, musinsa: 2.1, wconcept: 2.7, cm29: 3.1, thebarnet: 4.5 },
  { month: 'Apr', allincrew: 5.2, musinsa: 2.0, wconcept: 2.8, cm29: 3.2, thebarnet: 4.6 },
  { month: 'May', allincrew: 4.7, musinsa: 2.2, wconcept: 2.7, cm29: 3.0, thebarnet: 4.8 },
  { month: 'Jun', allincrew: 5.1, musinsa: 2.1, wconcept: 2.8, cm29: 3.2, thebarnet: 4.7 },
];

export const contentPerformance = [
  { id: 1, brand: 'Allincrew', platform: 'Instagram', type: '릴스',   title: '2025 SS 룩북 — 리넨 컬렉션', likes: 4820, comments: 312, shares: 891, views: 124000, date: '2025-05-28', er: 6.2, img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=300&fit=crop' },
  { id: 2, brand: 'Allincrew', platform: 'Instagram', type: '피드',   title: '미니멀 화이트 셋업 스타일링', likes: 3241, comments: 187, shares: 432, views: 0, date: '2025-05-25', er: 5.5, img: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=300&h=300&fit=crop' },
  { id: 3, brand: '29CM',      platform: 'Instagram', type: '릴스',   title: '스트리트 vs 포멀 대결', likes: 12400, comments: 834, shares: 2100, views: 380000, date: '2025-05-27', er: 3.8, img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300&h=300&fit=crop' },
  { id: 4, brand: '무신사',    platform: 'Instagram', type: '카드뉴스',title: '6월 트렌드 키워드 TOP 10', likes: 28000, comments: 1240, shares: 5400, views: 0, date: '2025-05-26', er: 1.9, img: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=300&h=300&fit=crop' },
  { id: 5, brand: 'W컨셉',     platform: 'Pinterest', type: '핀',     title: '모노톤 코디 무드보드', likes: 5600, comments: 0, shares: 12400, views: 89000, date: '2025-05-24', er: 3.1, img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300&h=300&fit=crop' },
  { id: 6, brand: '더바넷',    platform: 'YouTube',   type: '쇼츠',   title: '아이템 하나로 5가지 룩', likes: 9800, comments: 642, shares: 1800, views: 210000, date: '2025-05-23', er: 4.9, img: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=300&h=300&fit=crop' },
];

export const influencers = [
  { id: 1, name: '이수현',   handle: '@suhyun_style',    platform: 'Instagram', followers: 284000, er: 6.8,  category: '미니멀', tier: '매크로',   price: 1500000, relevance: 94, verified: true,  avatar: 'https://api.dicebear.com/7.x/personas/svg?seed=suhyun' },
  { id: 2, name: '박지우',   handle: '@jiwoo.fits',      platform: 'Instagram', followers: 89000,  er: 8.2,  category: '스트리트', tier: '마이크로', price: 450000,  relevance: 88, verified: false, avatar: 'https://api.dicebear.com/7.x/personas/svg?seed=jiwoo' },
  { id: 3, name: '김민서',   handle: '@minseo_kr',       platform: 'TikTok',    followers: 512000, er: 12.4, category: '캐주얼', tier: '매크로',   price: 2200000, relevance: 76, verified: true,  avatar: 'https://api.dicebear.com/7.x/personas/svg?seed=minseo' },
  { id: 4, name: '최유나',   handle: '@yunastyle_',      platform: 'Instagram', followers: 42000,  er: 9.7,  category: '오피스룩', tier: '나노',    price: 180000,  relevance: 91, verified: false, avatar: 'https://api.dicebear.com/7.x/personas/svg?seed=yuna' },
  { id: 5, name: '정하은',   handle: '@haeun.daily',     platform: 'YouTube',   followers: 176000, er: 5.4,  category: '데일리', tier: '마이크로', price: 980000,  relevance: 82, verified: true,  avatar: 'https://api.dicebear.com/7.x/personas/svg?seed=haeun' },
  { id: 6, name: '오세린',   handle: '@serin_ootd',      platform: 'Pinterest', followers: 63000,  er: 4.2,  category: '무드보드', tier: '마이크로', price: 320000,  relevance: 79, verified: false, avatar: 'https://api.dicebear.com/7.x/personas/svg?seed=serin' },
  { id: 7, name: '윤소미',   handle: '@somi.fashion',    platform: 'Instagram', followers: 1240000,er: 2.9,  category: '럭셔리', tier: '메가',     price: 8500000, relevance: 65, verified: true,  avatar: 'https://api.dicebear.com/7.x/personas/svg?seed=somi' },
  { id: 8, name: '한지민',   handle: '@jimin_fits_kr',   platform: 'Instagram', followers: 31000,  er: 11.2, category: '빈티지', tier: '나노',    price: 140000,  relevance: 85, verified: false, avatar: 'https://api.dicebear.com/7.x/personas/svg?seed=jimin2' },
];

export const aiIdeas = [
  {
    id: 1,
    title: '"출근룩 to 데이트룩" 트랜스폼 릴스',
    platform: 'Instagram',
    format: '릴스',
    trend: '트랜스포메이션',
    score: 94,
    tags: ['#오피스룩', '#데일리코디', '#변신룩'],
    desc: '무신사·29CM에서 최근 급상승 중인 "변신" 포맷. 같은 아이템으로 출근 → 데이트 룩 전환. 15–30초 편집, BTS 배경음악 활용 추천.',
    estimatedER: '6.2–8.4%',
    bestTime: '화·목 오후 7–9시',
  },
  {
    id: 2,
    title: '리넨 소재 무드보드 핀 시리즈',
    platform: 'Pinterest',
    format: '핀 시리즈',
    trend: '텍스처 포커스',
    score: 88,
    tags: ['#리넨패션', '#여름코디', '#미니멀룩'],
    desc: 'W컨셉 Pinterest에서 텍스처 클로즈업 핀이 평균 2.4배 저장률. 리넨 소재 아이템 5–7종 무드보드 구성. 쿨 베이지 팔레트 권장.',
    estimatedER: '3.8–5.1%',
    bestTime: '주말 오전 10–11시',
  },
  {
    id: 3,
    title: '5만원대 코디 챌린지 유튜브 쇼츠',
    platform: 'YouTube',
    format: '쇼츠',
    trend: '가성비',
    score: 91,
    tags: ['#5만원코디', '#가성비패션', '#알인크루'],
    desc: '더바넷·무신사 쇼츠 분석 결과 "예산 제한 코디" 포맷 조회수 평균 3.1배. 실제 상품 링크 포함 시 클릭율 4.2% 예상.',
    estimatedER: '8.1–12.3%',
    bestTime: '월·수 오전 8–9시',
  },
  {
    id: 4,
    title: '2025 SS 컬러 팔레트 카드뉴스',
    platform: 'Instagram',
    format: '카드뉴스',
    trend: '교육형 콘텐츠',
    score: 86,
    tags: ['#2025트렌드', '#컬러코디', '#패션팁'],
    desc: '트렌드 교육형 카드뉴스는 저장률이 피드 평균의 2.8배. 29CM 벤치마킹 포맷 적용. 6–8장 슬라이드, 첫 장에 강한 훅 문구 필수.',
    estimatedER: '4.5–6.0%',
    bestTime: '목·금 오후 12–2시',
  },
];

export const calendarEvents = [
  { id: 1, date: '2025-06-02', platform: 'Instagram', type: '릴스',   title: 'SS 룩북 2탄 — 린넨 컬렉션', status: 'scheduled', brand: 'Allincrew' },
  { id: 2, date: '2025-06-04', platform: 'Pinterest', type: '핀',     title: '여름 무드보드 — 쿨톤 화이트', status: 'draft',     brand: 'Allincrew' },
  { id: 3, date: '2025-06-05', platform: 'YouTube',   type: '쇼츠',   title: '5만원 코디 챌린지 #1',        status: 'scheduled', brand: 'Allincrew' },
  { id: 4, date: '2025-06-07', platform: 'Instagram', type: '피드',   title: '신상 오피스룩 스타일링',       status: 'draft',     brand: 'Allincrew' },
  { id: 5, date: '2025-06-09', platform: 'Instagram', type: '스토리', title: '플래시 세일 공지',             status: 'idea',      brand: 'Allincrew' },
  { id: 6, date: '2025-06-11', platform: 'YouTube',   type: '쇼츠',   title: '5만원 코디 챌린지 #2',        status: 'idea',      brand: 'Allincrew' },
  { id: 7, date: '2025-06-13', platform: 'Pinterest', type: '핀',     title: '가을 예고편 무드보드',         status: 'idea',      brand: 'Allincrew' },
  { id: 8, date: '2025-06-14', platform: 'Instagram', type: '카드뉴스',title:'6월 트렌드 키워드 TOP 5',      status: 'scheduled', brand: 'Allincrew' },
  { id: 9, date: '2025-06-16', platform: 'Instagram', type: '릴스',   title: '인플루언서 협업 콘텐츠 #1',   status: 'draft',     brand: 'Allincrew' },
  { id:10, date: '2025-06-18', platform: 'YouTube',   type: '쇼츠',   title: '브랜드 뒷이야기 — 팀 소개',   status: 'idea',      brand: 'Allincrew' },
  { id:11, date: '2025-06-20', platform: 'Instagram', type: '피드',   title: '고객 리뷰 모음 — 이달의 픽',  status: 'scheduled', brand: 'Allincrew' },
  { id:12, date: '2025-06-25', platform: 'Instagram', type: '릴스',   title: '하반기 컬렉션 티저',           status: 'idea',      brand: 'Allincrew' },
];

export const trendingHashtags = [
  { tag: '#린넨코디',     volume: 284000, growth: 34.2, platform: 'Instagram' },
  { tag: '#오피스룩',     volume: 512000, growth: 12.8, platform: 'Instagram' },
  { tag: '#미니멀패션',   volume: 398000, growth: 8.4,  platform: 'Instagram' },
  { tag: '#여름코디',     volume: 891000, growth: 41.3, platform: 'Instagram' },
  { tag: '#무드보드',     volume: 147000, growth: 18.9, platform: 'Pinterest' },
  { tag: '#가성비룩',     volume: 236000, growth: 22.1, platform: 'YouTube' },
  { tag: '#2025SS',       volume: 178000, growth: 55.7, platform: 'Instagram' },
  { tag: '#데일리코디',   volume: 1240000,growth: 5.2,  platform: 'Instagram' },
];

export const kpiData = {
  totalBrandsTracked: 4,
  avgCompetitorER: 3.3,
  allincrewER: 5.1,
  allincrewGrowthMoM: 7.3,
  contentScheduled: 5,
  aiIdeasGenerated: 28,
  influencerPool: 142,
  topTrend: '#2025SS',
};
