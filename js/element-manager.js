//即時関数で公開。仮引数globalが呼び出された際にwindowオブジェクトに置き換わる※これだけだとグローバル公開にならないため、中でelementManagerの代入が必要
(function(global){
    const elementManager = {
        //商品情報を表示させるための箱を用意する
        //関数createElementCardを定義し、elementManagerのプロパディに指定する引数elementsを持たせる(スプレット構文でDOM要素をまとめている)
        createElementCard: (...elements) => {
            //div要素を作成し、定数productCardに代入
            const productCard = document.createElement('div');
            //定数productに入っているDOM要素にクラス名product-cardを設定
            productCard.classList.add('product-card');
            //引数elementにforEachを使って変数elに一時保存する。(①で持たせた変数をforEachの処理に使う)
            elements.forEach(el => {
                //条件式に変数elはHTML要素から作られたインスタンスであるかを確認させる
                if (el instanceof HTMLElement) {
                    //productCardに変数elをappendChildする。
                    productCard.appendChild(el);
                }
            });
            //productCardを外部で使えるようにするためreturnする
            return productCard;
        },
        
        createProductNameLi : () => {
            const prodcuctNameLi = document.createElement('p');
            prodcuctNameLi.classList.add('product-name');
            return prodcuctNameLi;
        },
        createProductPriceLi : () => {
            const prodcuctPriceLi = document.createElement('p');
            prodcuctPriceLi.classList.add('product-price');
            return prodcuctPriceLi;
        },
        createProductCategoryLi  : () => {
            const productCategoryLi = document.createElement('p');
            productCategoryLi.classList.add('product-category');
            return productCategoryLi;
        },
        createProductItemLi : () => {
            const productItemLi = document.createElement('span');
            productItemLi.classList.add('product-item');
            return productItemLi;
        },
        createProductThumbnailImg : (url, alt = "商品画像") => {
            const img = document.createElement('img');
            img.classList.add('product-thumbnail');
            img.src = url;
            img.alt = alt;
            return img;
        },
        createProductQuantitySpan : () => {
            const quantitySpan = document.createElement('span');
            quantitySpan.classList.add('product-quantity');
            return quantitySpan;
        },
        createProductDescriptionP : () => {
            const descriptionP = document.createElement('p');
            descriptionP.classList.add('product-description');
            return descriptionP;
        }
    };
    //global.cartActionsと明示的にぶら下げることで初めてグローバル化される
    global.elementManager = elementManager;
})(window);