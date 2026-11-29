
4. API cheat sheet
   Who	Method and URL	What it does
   Everyone	POST /api/auth/login	Login
   Public	POST /api/auth/signup	Normal-user signup
   Logged in	GET /api/auth/me, PUT /api/auth/password	Profile, change password
   Admin	GET /api/admin/dashboard	Total users, stores, ratings
   Admin	GET /api/admin/users	List users. Filters: name, email, address, role. Sort: sortBy (name, email, address, role), order (asc, desc)
   Admin	POST /api/admin/users	Add a user, admin or owner. Body: name, email, address, password, role
   Admin	GET /api/admin/users/:id	Details, with rating and store for owners
   Admin	GET /api/admin/stores	List stores with average rating. Same filters; sortBy also accepts rating
   Admin	POST /api/admin/stores	Add a store. Body: name, email, address, optional ownerId
   Normal user	GET /api/stores	Stores with avgRating and the user's own myRating. Search with name and address
   Normal user	PUT /api/stores/:id/rating	Submit or change a rating. Body: { "rating": 4 }
   Owner	GET /api/owner/dashboard	Store, average rating, and the list of raters. Sort: sortBy (name, email, rating, date)
