//イベントリスナー：HTMLのページ読み込みが完了し、DOMツリーが完成したら下記以降の処理を読みこむ。
//asyncを引数として渡したことで、巻数内でawaitが使用可能になる
document.addEventListener('DOMContentLoaded',async()=>{
    
    // グローバル関数であるelementManagerオブジェクトにアクセスし、変数emに代入する
    const em = window.elementManager;
    //グローバル関数であるcartActionsオブジェクトにアクセスし、変数caに代入する
    const ca = window.cartActions;
    
   
    //商品データ（json）を整形して1件分のオブジェクトを作成する関数
    function createOneProductJson (json) {
        console.log(json)
        // idを取得し数値型に変換する
        const productId =  Number(json.id  ?? 0);
        //名前を取得する
        const productName = json.name ?? json.title?.rendered;
        // 金額を取得する
        const productPrice = json.meta?.price ?? null;
        //サムネイルを取得する
        const productThumbnail = json.thumbnail ?? json.thumbnail_url ?? 'no-image.jpg';
        //カテゴリーを取得する
        const terms = json._embedded?.['wp:term']?.flat() ?? [];
        const categories = terms.filter(t => t.taxonomy === 'product_category').map(t => t.name);
        //個数を取得する
        const productQuantity = Number(json.quantity ?? 0);
        //商品説明を取得する
        const productContent = json.content.rendered ?? null

        return {
            id:productId,
            name:productName,
            price:productPrice,
            thumbnail:productThumbnail,
            category:categories,
            quantity:productQuantity,
            content:productContent
        }
    }

     //em変数またはca変数の値が空の場合はコンソールエラーを出力する
    if (!em || !ca) {
        console.error('elementManager または cartActions が未定義です。window への公開を確認してください。');
        return;
    }
    // product-detail要素を取得し、root変数に代入する
    const root = document.getElementById('product-detail');
    //root変数に値が入っていない場合コンソールにエラーを発生する
    if (!root) {
        console.error('#product-detail が見つかりません');
        return;
    }

    //getProductObjectIdオブジェクトからIDを取得する関数
    function getSelectedProductIdFromLS () {
        //ローカルストレージからselectedProductのJsonデータを取得し、getjsonData変数に代入する
        const getJsonData = localStorage.getItem('selectedProduct');
        // getJsonDataにJsonデータが入っていない場合はnullを返す
        if(!getJsonData) {
            return null;
        }
        //getObjectData変数を宣言する
        let getObjectData;
        // 正常処理
        try {
            //getJsonData変数をオブジェクトに変換し、getJsonData変数に代入する
            getObjectData = JSON.parse(getJsonData);
        }
        // エラー時の対応
        catch(error) {
            //productDetailにtextContentを指定し、文字列'商品情報の取得に失敗しました'を代入する
            productDetail.textContent = '商品情報の取得に失敗しました';
            //コンソールにエラーを表示しnullを返す
            console.error('あなたのJSONデータは壊れています',error);
            return null;
        }
        //getObjectData.idにアクセスし、objectProductId変数に代入する
        const objectProductId = getObjectData.id;
        // objectProductIdの値が存在したら外部に返す。なければnullを返す
        return objectProductId ?? null;
    }
    // returnで返したobjectProductIdをobjectProductId変数を宣言して受け取る
    const objectProductId = getSelectedProductIdFromLS();




    // 先にクエリ ?id= の有無を判定して、あればそれを使う
    const urlId = new URLSearchParams(location.search).get('id');
    //testUrlIDを宣言し
    const testUrlId = urlId != null && urlId !== '';
    if (testUrlId!= null) {
        await fetchProduct(urlId);
    }

    
    if (testUrlId) { 
        await fetchProduct(urlId); 
      } else if (objectProductId != null) {
        await fetchProduct(objectProductId)
      } else {
        console.log('IDは取得できていません');
        return;
      }
      

    // 詳細ページ用（product-detail.js）
    if (location.search.includes('pid=')) {
      history.replaceState(null, '', location.pathname); 
    }


    //productページでクリックした商品を取得する関数
    async function fetchProduct() {
         //APIのURLをproductApi変数に代入する
         const productApi = `${location.origin}/wp-json/wp/v2/products/${objectProductId}?_embed`;
         //クリックした商品をfetchで取得する
         const response = await fetch(productApi);

         //読み込んだデータのステータスを確認する
         if(response.ok) {
            //fetchして取得したレスポンスデータをjson形式に変換する
            const conversionProductJson = await response.json();

            const normalized = createOneProductJson(conversionProductJson);
            console.log('[normalized detail]', normalized);

            //変換後のオブジェクトをJSON.stringifyして文字列にしてローカルストレージに保存する
            localStorage.setItem('selectedProduct',JSON.stringify(normalized));
            return normalized;
         }
    }   

    // ローカルストレージからselectedProductを取得し、オブジェクトに変換してからproductDetailData変数に代入する。取得できなかった場合はnullを代入する
    const productDetailData = JSON.parse(localStorage.getItem('selectedProduct') || 'null');
    //productDetailDataに値が入っていない場合
    if(!productDetailData) {
        //productDetail変数にtextContentを指定し、文字列 '商品情報の取得に失敗しました'を代入する
        productDetail.textContent = '商品情報の取得に失敗しました';
        // returnして処理を終了する
        return;
    }

    //product-image要素を取得
    const productImage = document.getElementById('product-image');
    //product-detail要素を取得
    const productDetail = document.getElementById('product-detail');
    //button-group要素を追加
    const buttonGroup = document.getElementById('button-group');
    
    
    //商品単体の情報を表示する関数
    function renderProductDetail (productData) {
        console.log(productData)
        //em変数に入っているオブジェクトのcreateProductNameLi関数にアクセスする
        const getNameEm = em.createProductNameLi();
        //クラス名を設定する
        getNameEm.classList.add('name-em');
        //productDetailDataオブジェクトのnameにアクセスし、名前を表示する
        getNameEm.textContent = productData.name;
        
        //em変数に入っているオブジェクトのcreateProductThumbnailImg関数にアクセスする
        const getThumbnailEm = em.createProductThumbnailImg( productData.thumbnail || productData.thumbnail_url || '');
        //クラス名を設定する
        getThumbnailEm.classList.add('thumbnail-em');
    
        //em変数に入っているオブジェクトのcreateProductPriceLi関数にアクセスする
        const getPriceEm = em.createProductPriceLi();
        //クラス名を設定する
        getPriceEm.classList.add('price-em');
        //productDetailDataオブジェクトのpriceにアクセスし、値段を表示する
        getPriceEm.textContent = `価格：${productData.price ?? '未設定'}`;

        //em変数に入っているオブジェクトのcreateProductCategoryLi関数にアクセスする
        const getCategoryEm = em.createProductCategoryLi();
        //クラス名を設定する
        getCategoryEm.classList.add('category-em');
        //productDetailDataオブジェクトのcategoryにアクセスし、カテゴリーを表示する
        getCategoryEm.textContent = `カテゴリー：${productData.category ??'未分類'}`;

        // ★ ここで description を追加
        const getDescriptionEm = em.createProductDescriptionP();
        getDescriptionEm.classList.add('description-em');
        // REST API の content.rendered には <p> が含まれるので innerHTML が安全
        console.log(productData);
        getDescriptionEm.innerHTML = productData.content || '説明は登録されていません';
        

        //const productImageArea変数を宣言し各要素代入する
        const productImageArea = em.createElementCard (getThumbnailEm)
        //productDetailArea変数を宣言し各要素を代入する
        const productDetailArea = em.createElementCard(
           getNameEm,
           getPriceEm,
           getCategoryEm,
           getDescriptionEm
        )

        //product-image要素にgetThumbnailEm要素をappendchildする
        productImage.appendChild(productImageArea);
        // product-detail要素に各要素をまとめてappendChildする
        productDetail.appendChild(productDetailArea);

        const quantityDisplay = em.createProductQuantitySpan();

        //productData.quantityの値を初期化する
        productData.quantity = Number(productData.quantity ?? 1);
        quantityDisplay.textContent = String(productData.quantity);

        //実引数productDetailData変数を渡されたdetailPageButton関数の引数をincreaseTheNumberButton関数が引き継ぐ(参照渡し)
        const plusButton  = window.cartActions.increaseTheNumberButton(productData, quantityDisplay);
        const minusButton = window.cartActions.reduceTheNumberButton(productData, quantityDisplay);
        const addButton   = window.cartActions.createAddToCartButton(productData);

        //buttonGroup要素の子要素にplusButtonを追加する
        buttonGroup.appendChild(plusButton);
        //buttonGroup要素の子要素にquantityDisplayを追加する
        buttonGroup.appendChild(quantityDisplay)
        //buttonGroup要素の子要素にminusButtonを追加する
        buttonGroup.appendChild(minusButton);
        // buttonGroup要素の子要素にaddButtonを追加する
        buttonGroup.appendChild(addButton);
        // productDetailの子要素にbuttonGroupを追加する
        productDetail.appendChild(buttonGroup);
    }
    //renderproductDetail関数を実行し、productDetailData変数を渡す
    renderProductDetail(productDetailData);


    //cartpage-or-productPage-buttonを取得し、cartPageOrProductPageButton変数に代入する
    const cartPageOrProductPageButton = document.getElementById('cartpage-or-productPage-button');

    //戻るボタンをクリックすると、productページに戻る関数(後でchatGPTに確認する)
    function transitionProductPageButton () {
        //product-link-button要素を取得し、productLinkButton変数に代入する
        const productLinkButton = document.getElementById('product-link-button');
        //product-link-buttonにクラス名を付与する
        productLinkButton.classList.add('transition-productpage-button');
        //product-link-buttonにtextContentを指定し、文字列"戻る"を代入する
        productLinkButton.textContent ="戻る";
        // 文字列productsをurl変数に代入する
        const url ="products"
        //クリックイベント:product-link-buttonをクリックしたら
        productLinkButton.addEventListener('click',()=>{
            //文字列productsを検知し、productページに遷移する
            location.href = url;
        })
        //cartpage-or-productPage-buttonの子要素にproductLinkButtonを追加する
        cartPageOrProductPageButton.appendChild(productLinkButton);
    }
    //transitionProductPageButton関数を実行する
    transitionProductPageButton();


     //カートに進むをクリックすると、cartページに遷移する
     function transitionCartPageButton () {
        //cartLinkButton変数にcart-link-button要素を代入する
        const cartLinkButton = document.getElementById('cart-link-button');
        //cart-link-button要素にクラス名を付与する
        cartLinkButton.classList.add('transition-cartpage-button');
        //cart-link-button要素にtextContentを指定し、カートを見るを表示する
        cartLinkButton.textContent ="カートを見る";
        //変数urlに文字列cartを代入する
        const url = "cart";
        //クリックイベント：cart-link-button要素をクリックした場合
        cartLinkButton.addEventListener('click',() => {
            //文字列cartを検知し、productページに遷移する
            location.href = url;
        })
        // cartpage-or-productPage-buttonの子要素にcartLinkButtonを追加する
        cartPageOrProductPageButton.appendChild(cartLinkButton);
    }
    //transitionCartPageButton関数を実行する
    transitionCartPageButton();
})





