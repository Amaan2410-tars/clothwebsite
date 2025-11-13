# LittleBigStore API Documentation

## Base URL

```
Production: https://api.littlebigstore.com
Staging: https://api-staging.littlebigstore.com
Local: http://localhost:3001
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Authentication

#### Request OTP
```http
POST /api/auth/otp
Content-Type: application/json

{
  "phone": "+919876543210"
}
```

**Response:**
```json
{
  "message": "OTP sent successfully"
}
```

#### Verify OTP
```http
POST /api/auth/verify
Content-Type: application/json

{
  "phone": "+919876543210",
  "otp": "123456"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "phone": "+919876543210"
  }
}
```

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

### Products

#### Get Products
```http
GET /api/products?category=clothing&page=1&limit=20&sort=price&order=asc
```

**Query Parameters:**
- `category` - Category slug
- `brand` - Brand name
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `rating` - Minimum rating
- `inStock` - true/false
- `page` - Page number
- `limit` - Items per page
- `sort` - Sort field (created_at, price, rating_average, title)
- `order` - Sort order (asc, desc)

**Response:**
```json
{
  "products": [
    {
      "id": "uuid",
      "sku": "LBS-000001",
      "title": "Product Name",
      "brand": "Brand Name",
      "price": 599,
      "mrp": 799,
      "images": ["url1", "url2"],
      "rating_average": 4.5,
      "rating_count": 120
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

#### Get Product by ID
```http
GET /api/products/:id
```

**Response:**
```json
{
  "id": "uuid",
  "title": "Product Name",
  "description": "Product description",
  "price": 599,
  "mrp": 799,
  "images": ["url1", "url2"],
  "variants": {
    "sizes": ["S", "M", "L"],
    "colors": ["Red", "Blue"]
  },
  "reviews": [...],
  "similarProducts": [...]
}
```

#### Check Product Availability
```http
GET /api/products/:id/availability?pincode=110001
```

**Response:**
```json
{
  "available": true,
  "quantity": 50,
  "pincode": "110001",
  "city": "New Delhi",
  "state": "Delhi",
  "codAvailable": true,
  "deliveryOptions": [
    {
      "type": "same_day",
      "label": "Same Day Delivery",
      "date": "2024-01-15",
      "charge": 0
    }
  ]
}
```

### Search

#### Search Products
```http
GET /api/search?q=baby+diapers&page=1&limit=20
```

#### Get Search Suggestions
```http
GET /api/search/suggestions?q=baby
```

### Cart

#### Get Cart
```http
GET /api/cart
Authorization: Bearer <token>
```

#### Add to Cart
```http
POST /api/cart
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "uuid",
  "quantity": 2,
  "variantSelection": {
    "size": "M",
    "color": "Blue"
  }
}
```

#### Update Cart Item
```http
PUT /api/cart/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}
```

#### Remove from Cart
```http
DELETE /api/cart/:id
Authorization: Bearer <token>
```

### Orders

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "shippingAddressId": "uuid",
  "paymentMethod": "card",
  "couponCode": "WELCOME10",
  "useClubCash": false
}
```

#### Get Orders
```http
GET /api/orders?page=1&limit=20
Authorization: Bearer <token>
```

#### Get Order by ID
```http
GET /api/orders/:id
Authorization: Bearer <token>
```

#### Track Order
```http
GET /api/orders/:id/track
Authorization: Bearer <token>
```

### Payments

#### Create Payment
```http
POST /api/payments/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "uuid",
  "method": "card"
}
```

#### Verify Payment
```http
POST /api/payments/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "uuid",
  "paymentId": "pay_xxx",
  "razorpayOrderId": "order_xxx",
  "signature": "signature_hash"
}
```

### Users

#### Get Profile
```http
GET /api/users/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}
```

#### Get Addresses
```http
GET /api/users/addresses
Authorization: Bearer <token>
```

#### Add Address
```http
POST /api/users/addresses
Authorization: Bearer <token>
Content-Type: application/json

{
  "pincode": "110001",
  "city": "New Delhi",
  "state": "Delhi",
  "line1": "123 Main Street",
  "line2": "Apt 4B",
  "label": "Home",
  "isDefault": true
}
```

#### Get Children
```http
GET /api/users/children
Authorization: Bearer <token>
```

#### Add Child
```http
POST /api/users/children
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Baby Doe",
  "dob": "2023-01-15",
  "gender": "male"
}
```

#### Get Wishlist
```http
GET /api/users/wishlist
Authorization: Bearer <token>
```

#### Add to Wishlist
```http
POST /api/users/wishlist
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "uuid"
}
```

### Admin

#### Get Products (Admin)
```http
GET /api/admin/products?page=1&limit=50&search=keyword
Authorization: Bearer <admin-token>
```

#### Create Product (Admin)
```http
POST /api/admin/products
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "sku": "LBS-000001",
  "title": "Product Name",
  "brand": "Brand Name",
  "categoryId": "uuid",
  "price": 599,
  "mrp": 799,
  "taxRate": 12,
  "images": ["url1", "url2"],
  "inventoryCount": 100,
  "isPublished": true
}
```

#### Get Orders (Admin)
```http
GET /api/admin/orders?status=pending&page=1&limit=50
Authorization: Bearer <admin-token>
```

#### Update Order Status (Admin)
```http
PUT /api/admin/orders/:id/status
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "shipped",
  "trackingNumber": "TRACK123456"
}
```

#### Get Dashboard Stats (Admin)
```http
GET /api/admin/dashboard
Authorization: Bearer <admin-token>
```

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message",
  "message": "Detailed error description (development only)"
}
```

**Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

- General endpoints: 100 requests per 15 minutes
- Auth endpoints: 5 requests per 15 minutes
- Payment endpoints: 10 requests per minute

## Webhooks

### Payment Webhook

Razorpay sends webhooks to:
```
POST /api/payments/webhook
```

The webhook includes a signature in the `X-Razorpay-Signature` header for verification.

