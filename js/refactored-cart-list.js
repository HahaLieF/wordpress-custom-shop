// DomcontentLoadイベントの登録
document.addEventListener('DOMContentLoaded', () => {
    // 商品を表示する一覧の要素を取得
    const cartList = document.getElementById('cart-list');
    
    //ローカルストレージに存在する商品データの配列
    const localStorageCartData = JSON.parse(localStorage.getItem('cart')) || [];
    
    //ローカルストレージをコピーした配列
    const cartData = [...localStorageCartData];
   

    //カートの商品数・商品名・値段・合計金額の要素を作成したオブジェクト
    const elementCreateManager = {
        //選択した商品の数を表示する<p>要素を作成する
        createProductPieces : () =>{
            const productPiecesLi = document.createElement('p');
            productPiecesLi.classList.add('product-pieces-li');
            //returnして外部で変数を使えるようにする
            return productPiecesLi;
        },
        //カートに入れた商品名を表示する<p>要素を作成する
        createProductName : () => {
            const productNameLi = document.createElement('p');
            productNameLi.classList.add('product-name-li');
            //returnして外部で変数を使えるようにする
            return productNameLi;
        },
        //カートに入れた商品の値段を表示する<span>要素を作成する
        createProductPrice : () => {
            const prodcuctPriceLi = document.createElement('span');
            prodcuctPriceLi.classList.add('create-product-price');
            //returnして外部で変数を使えるようにする
            return prodcuctPriceLi;
        },
        createSubTotalPrice : () => {
            const productSubPriceLi = document.createElement('span');
            productSubPriceLi.classList.add('product-sub-price-li');
            return productSubPriceLi;
        },
        //カート内の合計金額を表示する<span>要素を作成する
        createProductTotalPrice : () => {
            const prodcuctPriceTotalLi = document.createElement(`span`);
            prodcuctPriceTotalLi.classList.add('product-total-price-li');
            return prodcuctPriceTotalLi;
        }

    }

    //[2]各商品データを表示
    
    // localStorage.getItem('cart') の中身（配列形式）
    // [
    //     {
    //       id: 1,                     // 商品ID（WordPress投稿ID）
    //       name: "商品名A",            // 商品名
    //       price: 5000,               // 価格（数値）
    //       quantity: 2,               // 個数
    //       category: "カテゴリー名",   // 商品カテゴリー（文字列）
    //       thumbnail: "画像URL"        // 商品サムネイルURL
    //     },
    //     {
    //       id: 2,
    //       name: "商品名B",
    //       price: 3000,
    //       quantity: 1,
    //       category: "カテゴリー名",
    //       thumbnail: "画像URL"
    //     }
    //   ]


    //作成した要素に対応する商品データ(名前・個数・値段・サムネイル)を追加
    function addProductData () {
        cartData.forEach(item =>{
            console.log(item);
            //cssでレイアウトしやすいようにcartList直下に<li>要素を置く
            const productLi = document.createElement('div');
            productLi.classList.add('product-li');
            //カートに入れた商品名を追加
            const nameLi = elementCreateManager.createProductName();
            nameLi.textContent = item.name;
            //選択した商品の個数を追加
            const quantityLi = elementCreateManager.createProductPieces();
            quantityLi.textContent = `${item.quantity}個`;
            //カートに入れた商品のサムネイルを表示
            const thumbnailImage =document.createElement('img');
            thumbnailImage.src = item.thumbnail;
            thumbnailImage.alt = item.name;
            thumbnailImage.classList.add('product-thumbnail');
            // 一つの商品の個数と値段を計算した金額を表示するエリア
            const subTotalPriceLi = elementCreateManager.createSubTotalPrice();
            subTotalPriceLi.textContent = `${calculateSubtotal(item)}円`;
            //合計金額を表示するエリア
            const totalPriceLi = elementCreateManager.createProductTotalPrice();
            totalPriceLi.textContent = `${calculatingTheTotalAmount()}円`;

            //各ボタンを追加
            const addElementButton = addProductButton(item);
            const reduceElementButton = reduceProductButton(item);
            const deleteElementButton = createDeleteButton(item);

            //商品情報を左に配置するため、product-liの子要素にDOM要素を新規作成する

            const productStatus = document.createElement('div');
            productStatus.classList.add('product-status');
            productLi.appendChild(productStatus)
            
            //ボタン要素をまとめて右に配置するため、product-liの子要素にDOM要素を新規作成する
            const buttonGroup = document.createElement('div');
            buttonGroup.classList.add('button-group');
            productLi.appendChild(buttonGroup);


            //全てのDOM要素をproductStatusに追加
            productStatus.appendChild(thumbnailImage);
            productStatus.appendChild(nameLi);
            productStatus.appendChild(quantityLi);
            productStatus.appendChild(subTotalPriceLi);
            

            cartList.appendChild(productLi);
            buttonGroup.appendChild(addElementButton);
            buttonGroup.appendChild(reduceElementButton);
            buttonGroup.appendChild(deleteElementButton);
        })
    }


    // [3]増減・削除・レジに移動する機能をそれぞれ実装するベースのボタンを作成

        //ボタンのベース要素を作成し、各機能用にcloneNodeで複製して使用する
        const createButton = document.createElement('button');
        const baseButton = createButton.cloneNode(true);
        //※必要であればボタンをArray.fromを使って配列に変換する


    //商品を削除するボタンを作成(後でchatGPTに確認する)
    function createDeleteButton(product)  {
        //複製したボタン生成用変数を使って削除ボタンを作成する
        const deleteButton = baseButton.cloneNode(true);
        //textContentを使ってボタンにテキストを付与
        deleteButton.textContent ='削除する';
        //削除ボタンにクラスを付与
        deleteButton.classList.add('delete-button');

        //クリックイベント：商品カートに入っている対象の商品を削除する
        deleteButton.addEventListener('click', () => {
            const deleteItemSubject = cartData.filter((item)=> {
                return item.id === product.id;
            })
            //splice関数で削除するためのインデックス番号を取得
            if(deleteItemSubject.length > 0) {
                //削除対象のインデックス番号を取得
                const deleteIndex = cartData.findIndex(item => item.id === product.id);
                
                //条件式：変数deleteItemSubjectがtrue場合
                if(deleteIndex !== -1) {
                //クリックした商品をカートから削除する
                    cartData.splice(deleteIndex,1);
                }    
                 //ローカルストレージを更新する
                 localStorage.setItem('cart',JSON.stringify(cartData));
                 //ページを更新
                 location.reload();
            }  
        })
        return deleteButton;
    }
    




    //商品の個数を増加するボタンを作成(後でchatGPTに確認する)
    function addProductButton (product) {
        //複製したボタン生成用変数を使って増ボタンを作成
        const addButton = baseButton.cloneNode(true);
        //増加ボタンにテキストを付与
        addButton.textContent = "+";
        //増加ボタンにクラスを付与
        addButton.classList.add('increase-button');

        //クリックイベント：カートに入っている対象の商品の個数を一つずつ増やす
        addButton.addEventListener('click',()=>{
            //クリックした商品のインデックス番号を取得する
            const ifAddIndex = cartData.findIndex(item => item.id === product.id);
            //条件式：対象の商品が既にカートに入っている場合
            if(ifAddIndex !== -1) {
                //カートに入っているクリックした商品の数を一つ加算する
                cartData[ifAddIndex].quantity += 1
                //ローカルストレージを更新
                localStorage.setItem('cart',JSON.stringify(cartData));
                location.reload();
            }
        })
        return addButton;
    }
    
    //商品の個数を減らすボタンを作成(後でchatGPTに確認する)
    function reduceProductButton (product) {
        //複製したボタンを使って減ボタンを作成
        const reduceButton = baseButton.cloneNode(true);
        //減少ボタンにテキストを付与
        reduceButton.textContent = "-";
        //減少ボタンにクラスを付与
        reduceButton.classList.add('decrease-button');

        //クリックイベント：カートに入っている対象の商品の個数を一つずつ減らす
        reduceButton.addEventListener('click',()=>{
            //クリックした商品のインデックス番号を取得する
            const reduceIndex = cartData.findIndex(item => item.id === product.id);
            //条件式：対象の商品が既にカートに入っている場合
            if(reduceIndex !== -1 && cartData[reduceIndex].quantity > 1) {
                //カートに入っているクリックした商品を一つ減算する
                cartData[reduceIndex].quantity -= 1;
                //ローカルストレージを更新
                localStorage.setItem('cart',JSON.stringify(cartData));
                //ぺージを更新
                location.reload();
            }
        })
        return reduceButton;
    }


    //カート一覧からレジに進む処理を実装する関数(後でchatGPTに確認する)
    function proceedToCheckOut () {
        //index.phpに存在するbutton-cashier要素を取得する
        const goToTheRegisterButton = document.getElementById('button-cashier');
        //取得したボタンにテキストを付与する
        goToTheRegisterButton.textContent = 'レジに進む';
        //合計金額金額を計算するcalculatingTheTotalAmount関数を実行
        const subTotalPrice =calculatingTheTotalAmount();
        //合計金額を表示する場所(要素)を取得
        const subTotalArea = document.getElementById('subtotal-area');
        //表示する場所に小計金額を表示する
        subTotalArea.textContent = `合計${subTotalPrice}円`
        //クリックイベント：レジに進むをクリックしたら支払い画面へ遷移する
        goToTheRegisterButton.addEventListener('click',()=>{
            location.href = "";
        })
    }
    //addProductData関数を実行する
    addProductData();
    //proceedToCheckOut関数を実行する
    proceedToCheckOut();
    
    //戻るボタンをクリックすると、productページに戻る関数(後でchatGPTに確認する)
    function returnIndexPage() {
        //return-index-page-button要素を取得し、returnIndexPageButton変数に代入する
        const returnIndexPageButton = document.getElementById('return-index-page-button');
        // return-index-page-button要素にtextContentを指定し、文字列"戻る"を代入する
        returnIndexPageButton.textContent ="戻る";

        //クリックイベント：returnIndexPageButtonをクリックした場合
       returnIndexPageButton.addEventListener('click' ,() => {
            //productページに遷移する
            location.href = "products";
        })
    }
    returnIndexPage();

    
    

    //[4]商品の個数と値段を計算する処理(後でchatGPTに確認する)
    function calculateSubtotal(item) {
        //returnを使う理由が分からない
        return item.price * item.quantity;
    }


    //[5]合計金額を計算する処理(後でchatGPTに確認する)
    function calculatingTheTotalAmount() {
        //合計金額の計算
        const totalPrice = localStorageCartData.reduce((accmulator,item)=>{
            //returnを使う理由が分からない
            return accmulator + item.price * item.quantity;
        },0)
        //totalPrice変数を外部で使うためにreturnする
        return totalPrice;
    }
});