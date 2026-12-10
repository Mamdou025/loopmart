

import React from 'react';
import { BrowserRouter,Route,Routes } from 'react-router-dom';


import { Navigation } from './Components/Navigation';
import { AjouterProduit } from './Components/Ajouterproduit';
import {Pagepanier} from './Components/Monpanier'
import {Mycart} from './Components/Accueil'
import CollectionList from './Components/CollectionList';
import CategoryPage from './Components/CategoryPage';




import './Css-files/App.css';
import './Css-files/CarteProduit.css'
import './Css-files/FeaturedListings.css'
import './Css-files/SectionAccueil.css'
import './Css-files/Modal.css'
import './Css-files/Commentaires.css'
import './Css-files/AjouterProduit.css'
import './Css-files/Navbar.css'
import './Css-files/MonPanier.css'

import { images } from './data/images';
import { fetchProducts } from './api';
export const Styles = { carteproduit:["carteproduit","carteproduit2","carteproduit3","carteproduit4"], rectangle:["rectangle","rectangle2","rectangle3","rectangle4"],background:["green","blue","yellow","red"] };






class App extends React.Component {
  constructor(){
    super();
   this.state={ produits:[], cart:[], collection: [], searchQuery: ''}
  }

  handleSearch = (query) => {
    this.setState({searchQuery: query});
  }


componentDidMount() {
  this.loadProducts();
}

// Products and their stock come from the Loopmart server (server/ folder).
// If it is not running, the old sample data is shown instead (without stock).
loadProducts = async () => {
  try {
    const produits = await fetchProducts();
    this.setState({ produits });
  } catch (error) {
    console.log('Loopmart server not reachable, showing sample data:', error.message);
    const localData = images.map((p, idx) => ({
      ...p,
      id: p.id || `${p.src || ''}-${p.titre || idx}`
    }));
    this.setState({ produits: localData });
  }
}

// Called by the cart page once the server has saved the order.
onOrderPlaced = () => {
  this.setState({ cart: [] });
  this.loadProducts(); // refresh the stock numbers
}

  Addproduct = (img) => {
    const productId = img.id || `${img.src}-${img.titre}`;
    const kart = [...this.state.cart];
    const index = kart.findIndex((object) => object.id === productId);
    const inCart = index === -1 ? 0 : kart[index].qty;
    if (img.stock !== undefined && inCart >= img.stock) {
      alert(img.stock === 0 ? `"${img.titre}" is sold out` : `Only ${img.stock} left of "${img.titre}"`);
      return;
    }
    if (index === -1) {
      kart.push({ ...img, id: productId, qty: 1 });
    } else {
      kart[index].qty++;
    }
    this.setState({ cart: kart });
  };

  AddtoCollection = (img) => {
    const productId = img.id || `${img.src}-${img.titre}`;
    this.setState(prevState => {
      const exists = prevState.collection.find(item => item.id === productId);
      if (exists) return null;
      return { collection: [...prevState.collection, { ...img, id: productId }] };
    });
  }

  Addmore=(img)=>{
    img.qty++;
  }
 


  render() {
    const cartCount = this.state.cart.reduce((sum, p) => sum + p.qty, 0);
    const categories = Array.from(new Set(this.state.produits.map(p => p.category))).filter(Boolean);
    return (
      <BrowserRouter>
        <div className="App">
          <Navigation totalCount={cartCount} categories={categories} />
          <Routes>
            <Route
              path="/"
              element={
                <Mycart
                  elementscart={this.state.cart}
                  produits={this.state.produits}
                  Addproduct={this.Addproduct}
                  AddtoCollection={this.AddtoCollection}
                  searchQuery={this.state.searchQuery}
                  onSearch={this.handleSearch}
                />
              }
            />
            <Route
              path="/panier"
              element={
                <Pagepanier
                  totalCount={cartCount}
                  Addmore={this.Addmore}
                  cart={this.state.cart}
                  Addproduct={this.Addproduct}
                  AddtoCollection={this.AddtoCollection}
                  onOrderPlaced={this.onOrderPlaced}
                />
              }
            />
            <Route path="/Ajouter" element={<AjouterProduit />} />
            <Route path="/Collection" element={<CollectionList items={this.state.collection} Addproduct={this.Addproduct} AddtoCollection={this.AddtoCollection} />} />
            <Route
              path="/category/:name"
              element={
                <CategoryPage
                  produits={this.state.produits}
                  Addproduct={this.Addproduct}
                  AddtoCollection={this.AddtoCollection}
                />
              }
            />
          </Routes>
        </div>
      </BrowserRouter>
    );
  }

  
}

export default App;

