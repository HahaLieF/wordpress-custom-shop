document.addEventListener('DOMContentLoaded',(e) =>  {

  //product-listを取得
  const productList  = document.getElementById('product-list');
  //1ページあたりの表示件数
  const productsPerPage = 9;
  // 現在のページ
  let currentPage = 1;
  //totalPagesの意味を後で聞く
  let totalPages = 1;
  //page-nation要素を取得
  const pageNation = document.getElementById('page-nation');
  //jsonファイルを管理
  let productJson ="";
  //全商品を管理する配列
  let allProducts = [];

  //JSONデータのテキストと商品サムネイルを管理(商品一覧ページに表示している商品データの集合)
  const productDataManager = []
   

  //elementManagerオブジェクトをグローバル化する
  window.productDataManager = productDataManager;



  //複数の商品を正規化（一覧用）RESTAPIから受け取ったデータを、mapで１件ずつオブジェクトにして、最後に配列にまとめなおす関数
  function normalizeProducts(productJson) {
      
    //productJson配列にmap関数を指定し、各要素を整形して新しい配列として返す
    return productJson.map(json =>{
      const terms = json._embedded?.['wp:term']?.flat() ?? [];
      const categories = terms.filter(t => t.taxonomy === 'product_category').map(t => t.name);
        return {
          //json.idが存在したら取得、なければ0を。最後に数値型に変換する
          id: Number(json.id ?? 0),
          //json.titleか？を確認してからrenderedにアクセスする。json.title?.renderedがあればその値を、なければ''(空文字)を返す
          name: json.title?.rendered ?? '',
          //json?.metaを確認してからpriceにアクセスする。なければ0を返す(数値型の変換はしていない)
          price: json.meta?.price ?? 0,
          // 変数categoriesからカテゴリー名を取得する。なければ「未分類」
          category: categories ?? "未分類",
          //json.thumbnail_urlが存在したら取得、なければ"no-image.jpg"を返す
          thumbnail: json.thumbnail_url ?? "no-image.jpg",
          quantity:0
        };
    })
  }


  //単体の商品を正規化する関数（detail用）
  function   normalizeProduct(json) {
    return {
      //json.idにアクセスできなかった場合、0をセットし数値型に変換する
      id: Number(json.id  ?? 0),
      //json.nameにアクセス出来なかった場合、json.title?.renderedにアクセスする。
       name: json.name ?? json.title?.rendered,
      //json.priceにアクセスできなかった場合、json.metaにアクセスする。両方なければNaNと表示される
      price: Number(json.price ?? json.meta?.price),
      //json.thumbnailにアクセス出来なかった場合、json.thumbnail_urlにアクセスする。
      thumbnail: json.thumbnail ?? json.thumbnail_url,
      //_embedded['wp:term'] が配列ならそのまま使い、そうでなければjson.categoryがあればそれを使う。無ければ未分類を指定。
      category: (Array.isArray(json?._embedded?.['wp:term']) ? json._embedded['wp:term'] : (json.category || '未分類')),
      //json.quantityにアクセスできなかった場合、0をセットし数値型に変換する
      quantity: Number(json.quantity ?? 0),
    };
  }


  //商品データを管理
  async function fetchProducts(page = 1) {
    //APIのURLを変数productApiに代入
    const ProductApi = `${location.origin}/wp-json/wp/v2/products?_embed&per_page=${productsPerPage}&page=${page}`;
    //複数取得の場合は配列が返ってくる
    const response = await fetch(ProductApi);

    //読み込んだデータのステータスを確認する
    if(response.ok) {
      //fetchで取得したレスポンスをJSON形式で解析するまで待機
      productJson = await response.json();
      //レスポンスヘッダから総ページ数を取得し、数値型に変更しtotalPagesに代入する。なければ1を代入する
      totalPages = Number(response.headers.get('X-WP-TotalPages') ?? 1);
      //整形したデータをproductDataManagerに代入する(リファクタリング後ChatGPTに質問する)
      productDataManager.splice(0, productDataManager.length, ... normalizeProducts(productJson));
    }
        //productJson変数を外部で使うためにreturnする
    return normalizeProducts(productJson);
  }


  //商品をクリックしたら、クリックした商品の詳細ぺージに遷移する
  function transitionProductDetailPage(cardLi, product) {
   //クリックイベント：商品をクリックした場合
    cardLi.addEventListener('click', (e) => {
      //クリックされた要素の先祖に、buttonがある場合遷移しない（＋/−/追加ボタンのクリックは除外）
      if (e.target.closest('button')) return; 
      //変数pidにproduct?.idにアクセスし数値型に変換した値もしくはNaNを代入する
      const pid = Number(product?.id ?? NaN);
      // pidに代入している値が有限数ではない場合(ガード)
      if (!Number.isFinite(pid)) {
        //コンソールにエラー内容【'Invalid product id:', product?.id, product】を表示する
        console.error('Invalid product id:', product?.id, product);
        return;
      }
      // 変数oneにnormalizeProduct関数内でreturnして返したjsonデータを受け取る
      const one =  normalizeProduct(product);
      //jsonオブジェクトのキーidにpid変数内のidを代入する
      one.id = pid;
      //ローカルストレージにone変数(選択した商品の正規化データ全体)を保存する
      localStorage.setItem('selectedProduct', JSON.stringify(one));

      // ROUTES.detailUrl があればそれを使い、無ければ /product-detail/ を組み立てる（実在URLのベース）
      const base = ROUTES?.detailUrl || (location.origin + '/product-detail/');
      //変数urlにbase変数を引数として渡したURLオブジェクトを生成する
      const url = new URL(base);
      //URLオブジェクト内のクエリパラメータを取得し、文字列idの後ろに文字列に変換したpid変数をセットする
      url.searchParams.set('id', String(pid));
      // URLの末尾にidを付与したURLにページ移動する
      location.assign(url.toString());
    });
 }
      
  // productページ内に商品データを描画する関数
  function renderProductCard(product) {
    console.log(product)
    // サムネイル画像の <img> 要素を生成し変数thumbnail変数に代入する（elementManager が生成専用関数を持つ）
    const thumbnail = elementManager.createProductThumbnailImg(product.thumbnail);
    // 商品名の<li>要素を生成し変数nameに代入する（elementManager が生成専用関数を持つ）
    const name = elementManager.createProductNameLi(product.name);
    // <li>要素にtextContentを指定して商品オブジェクトのnameの値を代入する
    name.textContent = product.name;
    //金額を表示する<li>要素を生成しprice変数に代入する（elementManager が生成専用関数を持つ）
    const price = elementManager.createProductPriceLi();
    //<li>要素にtextContentを指定し、商品オブジェクトのpriceにアクセスした値を、もしくは未設定を表示する
    price.textContent = `価格:￥${product.price ?? '未設定'}`;
    //カテゴリーを表示する<li>要素を生成しcategory変数に代入する（elementManager が生成専用関数を持つ）
    const category = elementManager.createProductCategoryLi();
    //<li>要素にtextContentを指定し、product.categoryにアクセスした値を表示する
    category.textContent = `カテゴリー: ${product.category}`;
    //個数の<span>要素を生成し変数quantityDisplayに代入する
    const quantityDisplay = elementManager.createProductQuantitySpan();
    //<li>要素にtextContentを指定し0を表示する
    quantityDisplay.textContent = 0;

        
    // cartActionsはwindowオブジェクトに登録してあるため、
    // 他のJSファイルからも共通で参照できる（グローバルスコープで利用可能）
        
    // productとquantityDisplayを引数に渡して、数量を1増やすボタンを作成する
    const plusButton  = window.cartActions.increaseTheNumberButton(product, quantityDisplay);
    // productとquantityDisplayを引数に渡して、数量を1減らすボタンを作成する
    const minusButton = window.cartActions.reduceTheNumberButton(product, quantityDisplay);
    // productを引数に渡して、「カートに入れる」ボタンを作成する
    const addButton   = window.cartActions.createAddToCartButton(product);
        
    //renderProductCard関数内で作成した各DOM要素をまとめる<div>要素を作成し、card変数に代入する（elementManager が生成専用関数を持つ）
    const card = elementManager.createElementCard(
      thumbnail,
      name,
      price,
      category,
      minusButton,
      quantityDisplay,
      plusButton,
      addButton
    );

        
    // ★ クリック時の取り違え防止に “控え” を持たせる
    card.dataset.pid = String(Number(product.id));
    //product-list要素の子要素にcard変数を追加する
    productList.appendChild(card);
    //商品データと商品データを形成するDOM要素を引数に渡して、transitionProductDetailPage関数を実行し各商品毎のdetailページに遷移する
    transitionProductDetailPage(card,product);
  }

  //渡された商品を1ページに表示する関数
  function renderProductList(items) {
    //itemsが配列でなければ警告を出して処理を終了する（ガード節）
    if (!Array.isArray(items)) {
      console.warn('renderProductList: items is not an array', items);
      return;
    }
    // productList要素の中身をクリアにする
    productList.innerHTML = '';
    //item配列の各要素(商品データ)を順番に取り出し、renderProductCard関数で描画する
    items.forEach(renderProductCard);
  }


  //カートを見るボタンをクリックしたらcartページに遷移する関数
  function transitionCartPage () {
    //cart-link-buttonを取得しcartLinkButton変数に代入する
    const cartLinkButton = document.getElementById('cart-link-button');
    //クリックイベント：cart-link-buttonをクリックした場合
    cartLinkButton.addEventListener('click',()=>{
      //cartページに遷移する(URLを 'cart' に変更する)
      location.href = 'cart';
    })
  }
  //transitionCartPage関数を実行する
  transitionCartPage();
    

  //ページネーション描画関数(後でchatGPTに確認する)
  function renderPager (totalPage,currentPage) {
    //pageNationが存在しなければ、この先の処理はやらずに関数を終わらせる(値を返さないreturnは関数から抜けるという意味)
    if(!pageNation) return;
    pageNation.innerHTML = "";
    //button要素を作成し、prevButton変数に代入する
    const prevButton = document.createElement('button');
    // prevButton要素にtextContentを指定し、文字列"<"を代入する
    prevButton.textContent = '<';
    //prevButton要素にクラス名を付与
    prevButton.classList.add('prev-button');
    //現在のページが1ページ目の場合、preVButtonを無効化する
    prevButton.disabled = currentPage <= 1;
    //クリックイベント:prevButtonをクリックした場合
    prevButton.addEventListener('click',() => {
      //currentPageの値に1を減算し前の前のページ戻る
      loadProductsPage(currentPage -1);
    })
    //span要素を作成し、info変数に代入する
    const info = document.createElement('span');
    // span要素にtextContentを指定し、${currentPage} / ${totalPage}を代入する
    info.textContent =  `${currentPage} / ${totalPage}`;
    // button要素を取得し、nextButton変数に代入する
    const nextButton = document.createElement('button');
    // button要素にtextContentを指定し、文字列">"を代入する
    nextButton.textContent = '>';
    //nextButtonにクラス名'next-button'を付与する
    nextButton.classList.add('next-button');
    //現在のページが最後の場合、nextButtonを無効化する
    nextButton.disabled = currentPage >= totalPage;
    //クリックイベント:nextButtonをクリックした場合
    nextButton.addEventListener('click',() => {
      //currentPageの値に1を加算し次のページに進む
      loadProductsPage(currentPage + 1);
    })
    //pageNation要素にprevButtonを子要素に追加する
    pageNation.appendChild(prevButton);
    //pageNation要素にinfoを子要素に追加する
    pageNation.appendChild(info);
    //pageNation要素にnextButtonを子要素に追加する
    pageNation.appendChild(nextButton);
    //外部で各変数を使えるようにreturnする
    return {prevButton,info,nextButton,totalPages,currentPage};
  }

    //指定ページの商品の一覧を読み込む関数
  async function loadProductsPage(page = 1) {
    try {
      //そのページに対応する商品のJSONデータをAPIから取得する(loadProductsPage関数に1を渡しているため、1ページ目の商品データを取得する)
      const items = await fetchProducts(page);
      //グローバルに宣言したcurrentPageに現在のpageの値を代入する
      currentPage = page;
      //renderProductList関数にitems引数を渡して、HTMLに描画させる
      renderProductList(items);
            
      renderPager(totalPages, currentPage);
      //取得に失敗した場合の処理
    } catch (err) {
      // 取得に失敗した場合：一覧領域にエラーメッセージを表示する
      productList.innerHTML = '<p>商品を取得できませんでした。</p>';
      //もしpagenationに値が入っていたら処理を終了する(ガード)
      if (pageNation) 
        pageNation.innerHTML = '';
      }
  }    

      // 一覧ページのときだけ初期表示を実行
  if(document.getElementById('product-list')) {
      loadProductsPage(1);
  }

 
  //search.jsで関数を実行する
  window.renderProducts = renderProductList;
});



















