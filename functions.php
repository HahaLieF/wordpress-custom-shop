
<?php
add_action('wp_footer', function() {
    echo '<script>console.log("wp_footer called");</script>';
});


//css,jsファイルを読み込む
function custom_shop_enqueue_scripts () {
    //css
    wp_enqueue_style('custom-style', get_stylesheet_uri());
    //js
    wp_dequeue_script('custom-products');
}
add_action('wp_enqueue_scripts','custom_shop_enqueue_scripts',20);


// 共通ライブラリ（products と product-detail で読む）
add_action('wp_enqueue_scripts', function () {
    if ( is_page( array('products','product-detail') )    // ← スラッグを統一
         || is_page_template('page-product-detail.php') ) // ← テンプレでも拾う（保険）
    {
      $uri = get_stylesheet_directory_uri();
      $dir = get_stylesheet_directory();
      wp_enqueue_script('element-manager', $uri.'/js/element-manager.js', [], filemtime($dir.'/js/element-manager.js'), true);
      wp_enqueue_script('cart-actions',    $uri.'/js/cart-actions.js',    ['element-manager'], filemtime($dir.'/js/cart-actions.js'), true);
    }
  });



//productsページのみsearch.css・search.jsを読み込む
function custom_shop_enqueue_style_script_products () {
    if ( is_page('products') ) {
      $uri = get_stylesheet_directory_uri();
      $dir = get_stylesheet_directory();
      wp_enqueue_style('products', $uri.'/css/products.css', [], filemtime($dir.'/css/products.css'));
      wp_enqueue_style('search-css',$uri.'/css/search.css',[],filemtime($dir.'/css/search.css'));
      wp_enqueue_script('search-js',$uri.'/js/search.js',[],filemtime($dir.'/js/search.js'));
      wp_enqueue_script('refactored-products', $uri.'/js/refactored-products.js', ['element-manager'], filemtime($dir.'/js/refactored-products.js'), true);
  
      // 正しい detail のURLをJSに渡す（見つからなければ home_url にフォールバック）
      $p = get_page_by_path('product-detail');
      $detail_url = $p ? get_permalink($p) : home_url('/product-detail/');
      wp_localize_script('refactored-products', 'SHOP_ROUTES', [
        'detail' => $detail_url,
        'api'    => get_rest_url(),
      ]);
    }
  }
  add_action('wp_enqueue_scripts','custom_shop_enqueue_style_script_products');
  


// 固定ページ "product-detail" または "detail" の実URLを返すヘルパ

function my_get_detail_url() {
    $page = get_page_by_path('product-detail');
    if (!$page) $page = get_page_by_path('detail');
    return $page ? get_permalink($page->ID) : home_url('/product-detail/'); // 最後のフォールバック
}

add_action('wp_enqueue_scripts', function () {
    // ① 一覧ページ側に “実在ページの完全URL” を渡す
    if (is_page('products')) {
        // あなたの一覧JSハンドル名に合わせて変更（例：'refactored-products'）
        wp_localize_script('refactored-products', 'ROUTES', [
            'detailUrl' => esc_url_raw( my_get_detail_url() ),
        ]);
    }

    // ② 詳細ページ側の本体JSを読み込み、idを渡す（ページ判定はIDではなくスラッグでOK）
    if (is_page('product-detail') || is_page('detail') || is_page_template('page-product-detail.php') || is_page_template('page-detail.php')) {
        $uri  = get_stylesheet_directory_uri();
        $path = get_stylesheet_directory() . '/js/product-detail.js';
        $ver  = file_exists($path) ? filemtime($path) : null;

        wp_enqueue_script('product-detail', $uri.'/js/product-detail.js', ['element-manager','cart-actions'], $ver, true);
        wp_enqueue_style('detail',$uri.'/css/product-detail.css',array(), filemtime( get_template_directory() . '/css/product-detail.css' ));

        // ?id / ?pid どちらでも拾えるように
        $pid = (int) ($_GET['id'] ?? $_GET['pid'] ?? 0);

        wp_localize_script('product-detail', 'WP_DETAIL', [
            'rest'      => esc_url_raw( rest_url('wp/v2/products') ),
            'pid'       => $pid,
            'detailUrl' => esc_url_raw( my_get_detail_url() ),
        ]);
    }
});





//スラッグが'cart'のページだけ読み込む
function custom_shop_enqueue_style_script_cart () {
    if(is_page('cart')) {
        $uri = get_template_directory_uri();
        $dir = get_template_directory();
        wp_enqueue_style('cart',$uri.'/css/cart.css',array(), filemtime( get_template_directory() . '/css/cart.css' ));
        wp_enqueue_script('refactored-cart-list',$uri.'/js/refactored-cart-list.js',array(),filemtime($dir . '/js/refactored-cart-list.js'),true);
    }
}
add_action('wp_enqueue_scripts','custom_shop_enqueue_style_script_cart');





//商品カスタム投稿の作成
function create_custom_post_products() {
    $labels =  array (
        'name' => '商品一覧',
        'singular_name' => '商品',
        'add_new' => '商品を追加',
        'add_new_item' => '新しく商品を追加',
        'edit_item' => '商品を編集',
        'new_item' =>'新しい商品',
        'view_item' =>'商品を見る',
        'search_items' => '商品を検索',
        'not_found' =>'商品は見つかりませんでした',
        'not_found_in_trash' => 'ゴミ箱内に該当する商品が見つかりませんでした',
        'menu_name' => '商品一覧',
    );

    $args = array (
        'labels' => $labels,
        'description' => '商品一覧投稿',
        'public' => true,
        'publicly_queryable' => true,
        'show_ui' => true,
        'show_in_menu' => true,
        'show_in_rest' => true,
        'menu_position' => 3,
        'menu_icon' => 'dashicons-cart',
        'capability_type' => 'post',
        'has_archive' => true,
        'rewrite' => array('slug' => 'custom_post_products'),
        'supports' => array('title','editor','author','thumbnail','excerpt','comments','custom-fields'),
    );
    register_post_type('products', $args);
};

add_action('init','create_custom_post_products');
// 投稿にアイキャッチ画像（サムネイル）を使用可能にする
add_theme_support('post-thumbnails');



//商品のカスタム投稿タイプに値段を追加
function create_add_price () {
   $args = array (
        'type' => 'string',
        'single' => true,
        'show_in_rest' => true,
   );
   register_post_meta('products','price',$args);
};
add_action('init','create_add_price');


//商品カテゴリーのタクスノミーを追加
function register_product_category_taxonomy() {
    register_taxonomy('product_category','products',array (
        'label' => '商品カテゴリー',
        'public' => true,
        'hierarchical' => true,
        'show_in_rest' => true,
        'rewrite' =>['slug' =>'product-category'],
        'show_admin_column' => true,
    ));
};
add_action('init','register_product_category_taxonomy');


// 商品投稿画面にカスタムフィールド（価格）入力欄を追加
function add_price_meta_box() {
    add_meta_box(
        'product_price_meta',             // ID
        '価格',                            // タイトル
        'render_price_meta_box',          // コールバック関数
        'products',                       // 投稿タイプ
        'normal',                         // 表示位置
        'default'                         // 優先度
    );
}
add_action('add_meta_boxes', 'add_price_meta_box');

// 実際の入力フィールドを出力
function render_price_meta_box($post) {
    $value = get_post_meta($post->ID, 'price', true);
    echo '<label>価格（円）：</label>';
    echo '<input type="number" name="price" value="' . esc_attr($value) . '" />';
}

//カスタムフィールドをREST APIで返す
function register_product_meta_price() {
    //金額メタデータを登録
    register_post_meta('products','price',array(
        //REST APIで公開する
        'show_in_rest' => true,
        'single' => true,
        //priceのデータ型を指定
        'type' => 'number',
    ));
}
//WordPressがコア機能・プラグイン・テーマを読み込んだ直後に実行する
add_action('init','register_product_meta_price');

//入力した金額を保存する
function save_price_meta_price($post_id) {
        //自動保存ルーチンかどうか確認
        if(defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
            return;
        }
        //ユーザーが編集権限を持っていない場合は何もしない(パーミッションを後で調べる)
        if(!current_user_can('edit_post',$post_id)) {
            return;
        }
        //カスタムフィールドのキーがmetaに入力された情報を保存・更新する
        if(isset($_POST['price'])){
            update_post_meta($post_id,'price',(int)$_POST['price']);
        }
}

add_action('save_post_products','save_price_meta_price');

// メディアのREST APIを誰でも参照できるようにする
function allow_featured_media_for_rest() {
    register_rest_field('products',
        'thumbnail_url',
        array(
            'get_callback' => function($post_arr){
                $thumbnail_id = get_post_thumbnail_id($post_arr['id']);
                return wp_get_attachment_url($thumbnail_id);
            },
            'schema' => null,
        )
    );
}
add_action('rest_api_init', 'allow_featured_media_for_rest');
