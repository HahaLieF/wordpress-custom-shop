<?php get_header(); ?>
<main class="shop-container">
    <h1>カスタム通販サイト(ポートフォリオ)</h1>

    <!-- 検索フォーム -->
    <div class="flex">
        <div class="search-container">
            <input type="text" id="product-search" placeholder="商品名で検索">
            
        </div>
        <!-- カートボタン -->
        <button id="cart-link-button"><a href="<?php echo get_permalink(get_page_by_path('cart')); ?>" id="move-to-cart-button" class="button-cashier">カートを見る</a></button>
    </div>
    
    <!-- 商品一覧 -->
    <div id="product-list" class="product-list wrapper"></div>

    <!-- 小計 -->
    <p id="subtotal-area" class="sub-total-display"></p>

    <nav id="page-nation"></nav>
</main>

<?php get_footer(); ?>

