// Product scraper service
// Sources: 무신사 (public API), 29CM (BFF API via Playwright headers), W컨셉 (Playwright DOM)

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  discountRate: number;
  thumbnail: string;
  url: string;
  reviewCount: number;
  reviewScore: number;
  isSoldOut: boolean;
  source: 'musinsa' | '29cm' | 'wconcept';
  category?: string;
  gender?: string;
}

export interface ProductSearchResult {
  source: 'musinsa' | '29cm' | 'wconcept';
  products: Product[];
  totalCount: number;
  error?: string;
}

// ─── 무신사 ──────────────────────────────────────────────────
export async function searchMusinsa(keyword: string, page = 1, size = 30): Promise<ProductSearchResult> {
  try {
    const url = `https://api.musinsa.com/api2/dp/v2/plp/goods?gf=A&keyword=${encodeURIComponent(keyword)}&sortCode=POPULAR&isUsed=false&page=${page}&size=${size}&caller=SEARCH`;
    const res = await fetch(url, {
      headers: {
        'Referer': 'https://www.musinsa.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
      },
    });

    if (!res.ok) throw new Error(`Musinsa API ${res.status}`);
    const data = await res.json() as any;
    const list = data?.data?.list || [];
    const totalCount = data?.data?.totalCount || list.length;

    const products: Product[] = list.map((item: any) => ({
      id: String(item.goodsNo),
      name: item.goodsName,
      brand: item.brandName || item.brand,
      price: item.price || item.normalPrice,
      originalPrice: item.normalPrice,
      discountRate: item.saleRate || 0,
      thumbnail: item.thumbnail,
      url: item.goodsLinkUrl,
      reviewCount: item.reviewCount || 0,
      reviewScore: item.reviewScore || 0,
      isSoldOut: item.isSoldOut || false,
      source: 'musinsa',
      gender: item.displayGenderText,
    }));

    return { source: 'musinsa', products, totalCount };
  } catch (e: any) {
    return { source: 'musinsa', products: [], totalCount: 0, error: e.message };
  }
}

// ─── 29CM ────────────────────────────────────────────────────
// Uses the internal BFF API (POST) intercepted from browser traffic
export async function search29CM(keyword: string, page = 1, size = 50): Promise<ProductSearchResult> {
  try {
    const url = `https://display-bff-api.29cm.co.kr/api/v1/listing/items?colorchipVariant=treatment`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Referer': 'https://www.29cm.co.kr/',
        'Origin': 'https://www.29cm.co.kr',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        keyword,
        pageType: 'SRP',
        sortType: 'RECOMMENDED',
        facets: {},
        pageRequest: { page, size },
      }),
    });

    if (!res.ok) throw new Error(`29CM API ${res.status}`);
    const body = await res.json() as any;
    const list = body?.data?.list || [];
    const totalCount = body?.data?.pagination?.totalCount || list.length;

    const products: Product[] = list.map((item: any) => {
      const ev = item.itemEvent?.eventProperties || {};
      const inf = item.itemInformation || item.itemInfo || {};
      const img = inf.imageList?.[0] || {};
      // 새 API 구조: itemInfo.thumbnailUrl, 구 구조: itemInformation.imageList[0].imageUrl
      const thumbnail = item.itemInfo?.thumbnailUrl || img.imageUrl || '';
      return {
        id: String(item.itemId || ev.itemNo),
        name: ev.itemName || item.itemInfo?.productName || inf.itemName || '',
        brand: ev.brandName || item.itemInfo?.brandName || inf.brandName || '',
        price: ev.price || item.itemInfo?.displayPrice || inf.salePrice || 0,
        originalPrice: item.itemInfo?.originalPrice || inf.consumerPrice || ev.price || 0,
        discountRate: ev.discountRate || item.itemInfo?.saleRate || 0,
        thumbnail,
        url: item.itemUrl?.webLink || `https://product.29cm.co.kr/catalog/${item.itemId}`,
        reviewCount: item.itemInfo?.reviewCount || inf.reviewCount || 0,
        reviewScore: item.itemInfo?.reviewScore || inf.reviewScore || 0,
        isSoldOut: ev.isSoldout || item.itemInfo?.isSoldOut || false,
        source: '29cm',
        category: ev.middleCategoryName,
        gender: ev.largeCategoryName,
      };
    });

    return { source: '29cm', products, totalCount };
  } catch (e: any) {
    return { source: '29cm', products: [], totalCount: 0, error: e.message };
  }
}

// ─── W컨셉 (Playwright) ───────────────────────────────────────
// W컨셉은 공개 API가 없어서 Playwright로 HTML 파싱
// Node.js 환경에서 실행되므로 child_process로 Python playwright 호출
import { execSync } from 'child_process';

export async function searchWconcept(keyword: string): Promise<ProductSearchResult> {
  try {
    const script = `
import json, sys
from playwright.sync_api import sync_playwright

keyword = sys.argv[1]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
    ctx = browser.new_context(user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0')
    
    products = []
    def on_response(response):
        url = response.url
        if 'api-display.wconcept' in url and response.status == 200 and 'json' in response.headers.get('content-type',''):
            try:
                body = response.json()
                data = body.get('data', {})
                # productList from search
                plist = data.get('productList', [])
                if plist:
                    products.extend(plist)
            except: pass
    
    page = ctx.new_page()
    page.on('response', on_response)
    
    enc = keyword.replace(' ', '%20')
    page.goto(f'https://www.wconcept.co.kr/Search?keyword={enc}&genderType=ALL', timeout=20000)
    page.wait_for_timeout(4000)
    
    # If no API products found, parse DOM
    if not products:
        items = page.query_selector_all('[class*="prd-info"], [class*="product-item"], li[class*="prd"]')
        for item in items[:20]:
            name_el = item.query_selector('[class*="name"], [class*="title"]')
            price_el = item.query_selector('[class*="price"]')
            img_el = item.query_selector('img')
            link_el = item.query_selector('a')
            if name_el:
                products.append({
                    'itemName': name_el.inner_text().strip(),
                    'salePrice': 0,
                    'customerPrice': 0,
                    'imageUrl': img_el.get_attribute('src') if img_el else '',
                    'itemUrl': link_el.get_attribute('href') if link_el else '',
                    'reviewCnt': 0,
                    'reviewScore': 0,
                })
    
    browser.close()
    print(json.dumps(products))
`;

    const escaped = keyword.replace(/'/g, "\\'");
    const result = execSync(`python3 -c '${script.replace(/'/g, "'\\''")}' '${escaped}'`, {
      timeout: 30000,
      maxBuffer: 5 * 1024 * 1024,
    }).toString().trim();

    const list = JSON.parse(result) as any[];
    const products: Product[] = list.map((item: any, i: number) => ({
      id: item.itemCd || item.itemNo || String(i),
      name: item.itemName || '',
      brand: item.brandNameKr || item.brandNameEn || '',
      price: item.finalPrice || item.salePrice || item.customerPrice || 0,
      originalPrice: item.customerPrice || item.salePrice || 0,
      discountRate: item.finalDiscountRate || item.discountRate || 0,
      thumbnail: item.imageName ? `https://media.wconcept.co.kr/item/${item.itemCd}/${item.imageName}` : (item.imageUrl || ''),
      url: item.itemUrl ? `https://www.wconcept.co.kr${item.itemUrl}` : '',
      reviewCount: item.reviewCnt || 0,
      reviewScore: item.reviewScore || 0,
      isSoldOut: item.statusCd === '02' || false,
      source: 'wconcept',
      category: item.categoryDepthName2,
      gender: item.mediumName,
    }));

    return { source: 'wconcept', products, totalCount: products.length };
  } catch (e: any) {
    return { source: 'wconcept', products: [], totalCount: 0, error: e.message };
  }
}

// ─── Combined search ──────────────────────────────────────────
export async function searchAllPlatforms(keyword: string): Promise<{
  musinsa: ProductSearchResult;
  cm29: ProductSearchResult;
  wconcept: ProductSearchResult;
  totalCount: number;
  allProducts: Product[];
}> {
  // Run all in parallel
  const [musinsa, cm29, wconcept] = await Promise.all([
    searchMusinsa(keyword),
    search29CM(keyword),
    searchWconcept(keyword),
  ]);

  const allProducts = [
    ...musinsa.products,
    ...cm29.products,
    ...wconcept.products,
  ];

  return {
    musinsa,
    cm29,
    wconcept,
    totalCount: musinsa.totalCount + cm29.totalCount + wconcept.totalCount,
    allProducts,
  };
}
