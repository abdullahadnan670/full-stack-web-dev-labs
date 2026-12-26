# TechVault – React version of ecommerce.html

## Run
```
npm install
npm run dev        # opens on http://localhost:5173
```
The page needs the backend running on **http://localhost:3000**
(`GET /products`, `POST /orders`, `POST /auth/login`, `POST /auth/signup`).
To change the backend address edit **one line** in `src/config.js`.

## Folder structure
```
src/
  main.jsx            starts React, loads Bootstrap CSS
  App.jsx             ALL state + cart logic (parent component)
  config.js           API_URL
  App.css             the 3 custom CSS classes from the old <style>
  components/
    Navbar.jsx        top bar, cart badge, Login / Sign Up buttons
    Hero.jsx          banner
    ProductList.jsx   fetches nothing; just shows products it receives (props)
    Reviews.jsx       3 reviews from an array
    Cart.jsx          side cart: +, -, remove, total
    Checkout.jsx      order form -> POST /orders
    Login.jsx         login form  -> POST /auth/login
    Signup.jsx        signup form -> POST /auth/signup
    Modal.jsx         reusable popup (used by Checkout, Login, Signup)
```

## Old HTML  ->  React (viva cheat-sheet)
| Old ecommerce.html                              | React version                                   |
|-------------------------------------------------|-------------------------------------------------|
| `let products = []`, `let cart = []`            | `useState` in App.jsx                           |
| `loadProducts()` called at the bottom           | `useEffect(..., [])` – runs once on page load   |
| `innerHTML = products.map(...)`                 | `{products.map(p => <div key={p.id}>...)}`      |
| `updateCartUI()` rewrote the DOM by hand        | not needed – React re-renders when state changes|
| `onclick="addToCart(1)"`                        | `onClick={() => addToCart(product)}`            |
| `document.getElementById("cartBadge")...`       | `{totalItems}` inside JSX                       |
| Bootstrap JS `data-bs-toggle="modal"`           | `modal` state: `"cart" \| "checkout" \| "login" \| "signup" \| null` |
| `inputs[0].value, inputs[1].value ...`          | controlled inputs: `value` + `onChange` + `form` state |
| three copy-pasted modal wrappers                | one `<Modal>` component using `children`        |

Concepts used: components, props, `useState`, `useEffect`, `map` + `key`,
conditional rendering (`&&`, `? :`), controlled forms, lifting state up
(cart state lives in App, children receive it as props).
