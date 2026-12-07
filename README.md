# Verisk

### Compare products and shop with more confidence.

Verisk helps you explore product options from different sources in one place.
Search for an item, compare prices and trust information, and open the listing
that works for you.

![Verisk product search homepage](./public/home-page.png)

## Find the right product

1. Search for something you want to buy, or choose a popular search.
2. Browse Daraz and Hamrobazaar in separate, swipeable rows. Scroll or use the
   arrows to explore listings, and filter by source.
3. Browse results, review product details, ratings, and seller information.
4. Open the profile menu in the navigation. Choose **Settings** to update your
   display name or password, or **Search history** to revisit past searches.
   Select a history entry to run that search again.
5. Select any two products, including products from different sources, to
   compare their prices, ratings, trust scores, sellers, and availability side
   by side.
6. On Daraz Nepal listings, choose **Detailed Analysis** on a result or in its
   product details to see the trust score, its product and review components, an
   AI-generated review summary, and selected positive and negative reviews.
   Without written comments, the score uses product information only.
7. Select a product photo or review photo to view the full image on screen.
   Images scale to fit without being cropped.
8. Visit a retailer's page when you're ready to learn more or make a purchase.

All search results are available in horizontally scrollable source rows.
Searching does not require an account. Saving search history and managing an
account require sign-in.

## A few things to know

- Prices and availability can change; confirm them with the retailer.
- Product ratings and trust information are provided to help with comparison,
  not as a guarantee or endorsement.
- If the search service is waking after inactivity, keep the page open. Your
  search will retry automatically and show results when the service is ready.
- Review sentiment and trust scores are estimates; they do not verify a
  product's or seller's authenticity.
- The products shown depend on the search and the sources available to Verisk.

## Try Verisk on your computer

The project includes the website. Product search and account features need a
running Verisk service as well.

1. Install Node.js and npm.
2. In this folder, install the website dependencies and start the app:

   ```bash
   npm ci
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

The website uses the hosted service at
`https://fluentai-backend-1.onrender.com` by default. To use another backend,
set `API_BASE_URL` in a local `.env.local` file.

For deployments on a custom domain, set `NEXT_PUBLIC_SITE_URL` to the site's
origin so social preview image URLs use the correct host. Vercel deployments
can use the platform-provided URL when this variable is not set.
