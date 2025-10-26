document.addEventListener('DOMContentLoaded', async () => {
    //商品データを取得するためのREST APIエンドポイント
    const apiUrl = "http://localhost/wp-json/wp/v2/products?_embed&per_page=100";

     //input要素を取得する
     const productSearchInput = document.getElementById('product-search');

     //リスト要素を取得
     const productList = document.getElementById('product-list');

    //取得したデータを保持するallProducts配列を作成する

    let allProducts = [];
    let allProductsReady = null;

    // 前提: 上位で let allProducts = []; let allProductsReady = null; が宣言済み

    async function fetchProductsOnce() {
        if (allProducts.length) return allProducts;      // 既に取得済み
        if (allProductsReady) return allProductsReady;   // 取得中ならそれを待つ

        // 補助: 返却値を必ず「配列」に正規化
        //rawはサーバーが返すJSON文字列から配列の形が作ってあった。json()することで配列と認識される
        const toArrayProducts = (json) => {
            if (Array.isArray(json)) return json;
            if (Array.isArray(json?.products)) return json.products;
            if (Array.isArray(json?.items)) return json.items;
            if (Array.isArray(json?.data)) return json.data;
            if (json && typeof json === 'object') return Object.values(json);
            return [];
        };
    
        // 補助: 一覧/検索で使う統一フォーマットに正規化
        const normalizeProduct = (p) => {
            const media = p?._embedded?.['wp:featuredmedia']?.[0];
            const terms = p?._embedded?.['wp:term']?.flat() ?? [];
            
            // 各商品情報を取得する
            const categories = terms
                .filter(t => ['product_category', 'product_cat', 'category'].includes(t?.taxonomy))
                .map(t => t?.name)
                .filter(Boolean);
    
            const thumbnail =
                p?.thumbnail_url
                ?? media?.media_details?.sizes?.medium?.source_url
                ?? media?.media_details?.sizes?.thumbnail?.source_url
                ?? media?.source_url
                ?? 'no-image.jpg';
        
            const name =
                p?.title?.rendered
                ?? p?.name
                ?? p?.post_title
                ?? '';
        
            const price =
                p?.meta?._price
                ?? p?.acf?.price
                ?? p?.price
                ?? null;
        
            return {
                id: Number(p?.id ?? 0),
                name,
                nameLower: String(name).toLowerCase().normalize('NFKC'),
                thumbnail,
                // カテゴリは描画側が文字列想定なら join、配列想定なら categories をそのまま返してもOK
                category: categories.join(', '),
                price,
                quantity: 0,
            };
        };
    
        allProductsReady = (async () => {
        // 画像・カテゴリのために _embed を必ず付ける
        const url = apiUrl.includes('_embed')
            ? apiUrl : apiUrl + (apiUrl.includes('?') ? '&' : '?') + '_embed';
    
        const res = await fetch(url);
        if (!res.ok) {
            console.error('レスポンスエラーが発生しました', res.status);
            return [];
        }
    
        const raw = await res.json();
        const normalized = toArrayProducts(raw).map(normalizeProduct);
    
        allProducts = normalized;     // 単一のソース・オブ・トゥルース
        return allProducts;
        })();
    
        return allProductsReady;
    }
  
    
      

    //商品を検索する機能を持った関数
    async function runSearch () {
        // allProductを取得する
        if (!allProducts.length) await fetchProductsOnce();
        //検索ボックスに入力した値を取得し、keyword変数に代入する
        const keyWord = productSearchInput.value.toLowerCase();
        //filter関数を使って該当する商品を取得する処理を、result変数に代入する
        const searchResult = allProducts.filter(product => String(
            product.name
            ?? product.title?.rendered
            ?? product.post_title
            ?? product.slug
            ?? ''
          ).toLowerCase().includes(keyWord));
        return searchResult;
    }

    // await fetchProductsOnce();
    


    //ライブ検索する関数
    function searchRenderProducts () {
    //inputイベント：検索ボックスへの入力ごとに、リアルタイムで検索を実行する（keyupよりもリアルタイム性が高いためinputを使用）
        productSearchInput.addEventListener('input',async()=>{
            const result = await runSearch();

            //条件式：検索した商品名がヒットした場合
            if(result.length > 0) {
                //【true】該当する商品が見つかった場合→該当する商品名を表示する
                window.renderProducts(result)
            }else{
                //【false】0件の場合→innerHTMLを使って【該当する商品が見つからない】と表示する
                productList.innerHTML = '<p>該当する商品がありません</p>';
            }
        });
    }

    searchRenderProducts();
    

})




