// 即時関数でスコープを閉じる。仮引数 global には呼び出し時に window が渡される。
// グローバル公開にするには最後に global.cartActions に代入が必要。
(function(global){
    function addToCart(product) {
        //現在のカート情報を取得
        const presentCartData = JSON.parse(localStorage.getItem('cart')) || [];
        //該当する商品がカートの中身に存在するかチェックするための変数
        const presentIndex = presentCartData.findIndex(item => item.id === product.id);

        //条件式：商品がカートに存在していた場合
        if(presentIndex !== -1) {
            //既に存在する場合はproduct.quantity分だけ数量を加算する
            presentCartData[presentIndex].quantity += product.quantity;
        }else{
            //商品が存在しない場合はカートに新規追加する
            //元のproductを変更しないよう、スプレッド構文でコピーを作成し、コピー側に値を設定する
            const productToAdd = {...product};
            // product.price が未定義なら 0 をセットする
            productToAdd.price = product.price ?? 0;
            // 数量が 0 以下にならないよう 1 に矯正する
            productToAdd.quantity = product.quantity > 0 ? product.quantity : 1; 
            // presentCartData配列の末尾に選択した商品データを追加する
            presentCartData.push(productToAdd);
        }
        //ローカルストレージに現在のカート情報を保存する
        localStorage.setItem('cart',JSON.stringify(presentCartData));
    }   


    //+ボタンをクリックしたら、個数を一つ増やす関数
    function increaseTheNumberButton(product, quantityDisplay) {
        // button要素を生成する
        const button = document.createElement('button');
        //button要素にtextContentを指定し、文字列"+"を代入する
        button.textContent = '+';
        //button要素にクラス名を付与する
        button.classList.add('increase-button');

        //クリックイベント：+ボタンをクリックした場合
        button.addEventListener('click', () => {
            // product.quantity を数値化し、+1した結果を q に代入する
            const q = Number(product.quantity ?? 0) + 1;
            //数値型に変換した値をproduct.quantityに代入する(データを更新)
            product.quantity = q;
            //変数qの値を文字列に変換し、quantityDisplayに反映させる(UIを更新)
            quantityDisplay.textContent = String(q);
        });
        //button要素を外部で使うためにreturnする
        return button; 
    }

    //-ボタンをクリックしたら、個数を一つ減らす関数
    function reduceTheNumberButton(product, quantityDisplay) {
         //button要素を作成
        const button = document.createElement('button');
        //button要素にtextContentを指定し、文字列"-"を代入する
        button.textContent = '-';
        //button要素にクラス名を付与する
        button.classList.add('decrease-button');
    
        //クリックイベント：-ボタンをクリックした場合
        button.addEventListener('click', () => {
            //条件式：product.quantityの値が0を上回っている場合
            if (product.quantity > 0) {
                //product.quantityの値を-1減らす(データを更新)
                product.quantity--;
                //product.quantityの値をquantityDisplayに反映させる(UIを更新)
                quantityDisplay.textContent = product.quantity;
            }
        });
        //変数buttonをreturnし外部でもbuttonを使えるようにする
        return button;
    }

    //個数を選択した前提で、カートに入れるをクリックしたら、カート内に商品の情報を格納する関数
    function createAddToCartButton(product) {
        //button要素を作成
        const button = document.createElement('button');
        //button要素にtextContentを指定し、文字列"カートに入れる"を代入する
        button.textContent = 'カートに入れる';
        //button要素にクラス名を付与する
        button.classList.add('add-to-cart');
        //クリックイベント:button要素をクリックした場合
        button.addEventListener('click', (e) => {
            //クリックイベントを止め、親要素の click が発火しないようにする
            e.stopPropagation();
            //addToCart関数を実行し、選択した商品をカートに入れる
            addToCart(product);
        });
        // button要素を外部でも使えるようにreturnする
        return button;
    }
    //global.cartActionsと明示的にぶら下げることで初めてグローバル化される
    global.cartActions = { addToCart, increaseTheNumberButton, reduceTheNumberButton, createAddToCartButton };
})(window);