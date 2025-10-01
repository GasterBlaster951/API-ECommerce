import React, { useState, useEffect } from 'react';
import './App.css';

// --- Interfaces de Tipo para os Dados da API ---
interface Rating {
  rate: number;
  count: number;
}

interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: Rating;
}

// Nova interface para os itens do carrinho, incluindo a quantidade
interface CartItem extends Product {
  quantity: number;
}

interface CartProduct {
  productId: number;
  quantity: number;
}

interface Cart {
  id: number;
  userId: number;
  date: string;
  products: CartProduct[];
}

interface User {
  id: number;
  username: string;
  name: {
    firstname: string;
    lastname: string;
  };
}

// --- Componente Principal ---
function App() {
  // --- Estados da Aplicação ---
  const [view, setView] = useState<'login' | 'catalog' | 'details' | 'cart' | 'checkout'>('login');
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);
  const [cartProducts, setCartProducts] = useState<CartItem[]>([]);
  const [username, setUsername] = useState('johnd');
  const [password, setPassword] = useState('m38rmF$');
  const [loginError, setLoginError] = useState('');
  // Novo estado para o termo de busca
  const [searchTerm, setSearchTerm] = useState('');
  // Novo estado para a ordenação
  const [sortOrder, setSortOrder] = useState('default');
  // Novo estado para controlar o carregamento
  const [loading, setLoading] = useState(true);
  // Novos estados para paginação
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; // Define quantos produtos por página
  // Efeito para buscar todos os produtos na montagem inicial
  useEffect(() => {
    fetch('https://fakestoreapi.com/products')
      .then(res => res.json())
      .then((data: Product[]) => {
        setProducts(data);
        setLoading(false); // Desativa o carregamento após sucesso
      })
      .catch(err => {
        console.error('Erro ao buscar produtos:', err);
        setLoading(false); // Desativa o carregamento em caso de erro
      });
  }, []);

  // Efeito para verificar se o usuário já está logado (token no localStorage)
  useEffect(() => {
    if (token) {
      const userId = 2; // ID do usuário 'johnd'
      // Busca dados do usuário
      fetch(`https://fakestoreapi.com/users/${userId}`)
        .then(res => res.json())
        .then((userData: User) => {
          setUser(userData);
        })
        .catch(err => console.error("Erro ao buscar dados do usuário:", err));

      // Busca carrinho do usuário
      fetch(`https://fakestoreapi.com/carts/user/${userId}`)
        .then(res => res.json())
        .then((cartData: Cart[]) => {
          if (cartData.length > 0 && products.length > 0) {
            const apiCart = cartData[0];
            const initialCartItems: CartItem[] = apiCart.products.map(cartProduct => {
              const productDetails = products.find(p => p.id === cartProduct.productId);
              if (productDetails) {
                // Combina os detalhes do produto com a quantidade do carrinho da API
                return { ...productDetails, quantity: cartProduct.quantity };
              }
              return null;
            }).filter((item): item is CartItem => item !== null); // Remove quaisquer itens nulos
            setCartProducts(initialCartItems);
          }
        })
        .catch(err => console.error("Erro ao buscar carrinho:", err));
    }
  }, [token, products]);
  // Função para login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('https://fakestoreapi.com/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
      .then(res => res.json())
      .then(data => {
        if (data.token) {
          setToken(data.token);
          localStorage.setItem('token', data.token);
          setView('catalog');
          setLoginError('');
        } else {
          setLoginError('Usuário ou senha inválidos');
        }
      })
      .catch(() => setLoginError('Erro ao fazer login'));
  };

  // Função para logout
  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setCartProducts([]);
    localStorage.removeItem('token');
    setView('login');
  };

  // Função para clicar em produto
  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setView('details');
  };

  const handleBackToCatalog = () => {
    setSelectedProduct(null);
    setView('catalog'); // Simplificado para sempre voltar ao catálogo principal
  };

  const handleAddToCart = (productToAdd: Product) => {
    setCartProducts(prevCart => {
      const existingProduct = prevCart.find(item => item.id === productToAdd.id);
      if (existingProduct) {
        // Se o produto já existe, aumenta a quantidade
        return prevCart.map(item =>
          item.id === productToAdd.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        // Se for um novo produto, adiciona com quantidade 1
        return [...prevCart, { ...productToAdd, quantity: 1 }];
      }
    });
    alert(`"${productToAdd.title}" foi adicionado/atualizado no carrinho!`);
  };

  const handleIncreaseQuantity = (productId: number) => {
    setCartProducts(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const handleDecreaseQuantity = (productId: number) => {
    setCartProducts(prevCart =>
      prevCart.map(item =>
        item.id === productId && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      ).filter(item => item.quantity > 0) // Remove o item se a quantidade for 0
    );
  };

  const handleRemoveFromCart = (productIdToRemove: number) => {
    // Filtra a lista de produtos do carrinho, mantendo apenas os que não têm o ID a ser removido
    setCartProducts(prevCartProducts =>
      prevCartProducts.filter(product => product.id !== productIdToRemove)
    );
    alert('Produto removido do carrinho.');
  };

  const handleGoToCheckout = () => {
    setView('checkout');
  };

  const handleFinalizePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Compra finalizada com sucesso! Obrigado por comprar na FakeStore.');
    setCartProducts([]); // Limpa o carrinho
    setView('catalog'); // Volta para o catálogo
  };

  // Filtra os produtos com base no termo de busca
  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Ordena os produtos com base na seleção do usuário
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOrder) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      default:
        return 0; // Mantém a ordem original (da API)
    }
  });

  // Lógica de Paginação
  const indexOfLastProduct = currentPage * itemsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - itemsPerPage;
  const currentProducts = sortedProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => setCurrentPage(pageNumber);

  // --- Funções de Renderização ---

  const renderHeader = () => (
    <header className="app-header">
      <h1 onClick={() => user && setView('catalog')}>Brechó do <span>Breno</span></h1>
      {user && (
        <div className="user-info">
          <span>Olá, {user.name.firstname}</span>
          <button className="cart-button" onClick={() => setView('cart')}>
            Carrinho ({cartProducts.length})
          </button>
          <button className="logout-button" onClick={handleLogout}>Sair</button>
        </div>
      )}
    </header>
  );

  const renderLogin = () => (
    <div className="login-container">
      <form className="login-form" onSubmit={handleLogin}>
        <h2>Bem-vindo à FakeStore</h2>
        <p>Use <strong>johnd</strong> e <strong>m38rmF$</strong> para testar.</p>
        <input
          type="text"
          placeholder="Usuário"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Entrar</button>
        {loginError && <p className="login-error">{loginError}</p>}
      </form>
    </div>
  );

  const renderProductGrid = (items: CartItem[], title: string, isCartView: boolean = false) => (
    <div>
      <h2>{title}</h2>
      <div className="product-grid">
        {items.map(product => (
          <div key={product.id} className="product-card">
            {/* Área clicável que leva aos detalhes do produto */}
            <div className="card-clickable-area" onClick={() => handleProductClick(product)}>
              <div className="product-image-container">
                <img src={product.image} alt={product.title} className="product-image" />
              </div>
              <div className="product-details">
                <h3 className="product-title">{product.title}</h3>
                <div className="product-footer">
                  <span className="product-price">${product.price.toFixed(2)}</span>
                  <span className="product-rating">⭐ {product.rating.rate}</span>
                </div>
              </div>
            </div>
            {/* Mostra o botão "Remover" apenas na tela do carrinho */}
            {isCartView && (
              <div className="cart-actions">
                <div className="quantity-controls">
                  <button onClick={() => handleDecreaseQuantity(product.id)}>-</button>
                  <span>{product.quantity}</span>
                  <button onClick={() => handleIncreaseQuantity(product.id)}>+</button>
                </div>
                <button
                  className="remove-from-cart-button"
                  onClick={() => handleRemoveFromCart(product.id)}
                >
                  Remover
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderCheckout = () => {
    const total = cartProducts.reduce((sum, product) => sum + product.price * product.quantity, 0);

    return (
      // Botão "Voltar para o Carrinho" na tela de checkout
      <div className="checkout-container">
        <button className="back-button" onClick={() => setView('cart')}>
          &larr; Voltar para o Carrinho
        </button>
        <h2>Finalizar Compra</h2>
        <div className="checkout-layout">
          <div className="checkout-form-container">
            <h3>Detalhes de Pagamento e Entrega</h3>
            <form className="checkout-form" onSubmit={handleFinalizePurchase}>
              <input type="text" placeholder="Nome Completo" required />
              <input type="email" placeholder="E-mail" required />
              <input type="text" placeholder="Endereço" required />
              <input type="text" placeholder="Cidade" required />
              <input type="text" placeholder="CEP" required />
              <button type="submit" className="finalize-button">Finalizar Compra</button>
            </form>
          </div>
          <div className="checkout-summary">
            <h3>Resumo do Pedido</h3>
            {cartProducts.map(product => (
              <div key={product.id} className="summary-item">
                <span>{product.title} (x{product.quantity})</span>
                <span>${product.price.toFixed(2)}</span>
              </div>
            ))}
            <div className="summary-total">
              <strong>Total</strong>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderProductDetails = () => {
    if (!selectedProduct) return null;
    const { image, title, description, price, category, rating } = selectedProduct;

    return (
      <div>
        <button className="back-button" onClick={handleBackToCatalog}>
          &larr; Voltar
        </button>
        <div className="product-detail-container">
          <img src={image} alt={title} />
          <div className="product-detail-info">
            <span className="category">{category}</span>
            <h2>{title}</h2>
            <p className="price">${price.toFixed(2)}</p>
            <div className="product-rating">
              ⭐ {rating.rate} ({rating.count} avaliações)
            </div>
            <p className="description">{description}</p>
            <button
              className="add-to-cart-button"
              onClick={() => handleAddToCart(selectedProduct)}
            >
              Adicionar ao Carrinho
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (view) {
      case 'login':
        return renderLogin();
      case 'details':
        return renderProductDetails();
      case 'cart':
        // Se o carrinho estiver vazio, mostra uma mensagem
        if (cartProducts.length === 0) {
          return (
            <div className="empty-cart-container">
              <h2>Seu carrinho está vazio</h2>
              <p>Parece que você ainda não adicionou nenhum item.</p>
              <button className="finalize-button" onClick={() => setView('catalog')}>
                Ver produtos
              </button>
            </div>
          );
        }
        const cartTotal = cartProducts.reduce((sum, product) => sum + product.price * product.quantity, 0);
        return (
          <div>
            <button className="back-button" onClick={() => setView('catalog')}>
              &larr; Voltar para Produtos
            </button>
            {renderProductGrid(cartProducts, 'Seu Carrinho', true)} {/* Passa 'true' para indicar que é a view do carrinho */}
            {cartProducts.length > 0 && (
              <div className="cart-summary">
                <div className="summary-total">
                  <strong>Total do Carrinho:</strong>
                  <strong>${cartTotal.toFixed(2)}</strong>
                </div>
                <button className="finalize-button" onClick={handleGoToCheckout}>
                  Ir para o Checkout
                </button>
              </div>
            )}
          </div>
        );
      case 'catalog':
      default:
        return (
          <>
            {loading ? (
              <div className="loading-container">
                <div className="spinner"></div>
              </div>
            ) : (
              <>
            {/* Container da Barra de Busca */}
            <div className="search-container">
              <input
                type="text"
                placeholder="Buscar produtos pelo nome..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <div className="sort-container">
                <label htmlFor="sort-order">Ordenar por:</label>
                <select
                  id="sort-order"
                  className="sort-select"
                  value={sortOrder}
                  onChange={(e) => {
                    setSortOrder(e.target.value);
                    setCurrentPage(1); // Reseta para a primeira página ao mudar a ordenação
                  }}
                >
                  <option value="default">Padrão</option>
                  <option value="price-asc">Menor Preço</option>
                  <option value="price-desc">Maior Preço</option>
                </select>
              </div>
            </div>
            {renderProductGrid(currentProducts.map(product => ({ ...product, quantity: 1 })), 'Catálogo de Produtos', false)}
            {/* Controles de Paginação */}
            {totalPages > 1 && (
              <div className="pagination-container">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="page-button"
                >
                  Anterior
                </button>
                <span className="page-info">Página {currentPage} de {totalPages}</span>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="page-button"
                >
                  Próximo
                </button>
              </div>
            )}
              </>
            )}
          </>
        );
      case 'checkout':
        return renderCheckout();
    }
  };

  // --- Renderização Principal ---
  return (
    <div>
      {view !== 'login' && renderHeader()}
      <main className="container">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
    