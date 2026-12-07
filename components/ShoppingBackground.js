export default function ShoppingBackground() {
  return (
    <div className="shopping-ambience" aria-hidden="true">
      <svg className="shopping-float shopping-tote" viewBox="0 0 48 48">
        <path d="M10 17h28l-2 25H12l-2-25Z" />
        <path d="M17 17v-5a7 7 0 0 1 14 0v5" />
      </svg>
      <svg className="shopping-float shopping-cart" viewBox="0 0 48 48">
        <path d="M8 12h32l-4 19H13L8 12Z" />
        <path d="M8 12 5 6H2" />
        <circle cx="17" cy="38" r="2.5" />
        <circle cx="34" cy="38" r="2.5" />
      </svg>
      <svg className="shopping-float shopping-tag" viewBox="0 0 48 48">
        <path d="m8 8 16-3 19 19-18 18L6 23 8 8Z" />
        <circle cx="15" cy="15" r="2" />
      </svg>
      <svg className="shopping-float shopping-gift" viewBox="0 0 48 48">
        <path d="M8 21h32v22H8zM5 14h38v7H5zM24 14v29" />
        <path d="M24 14c-9 0-13-6-9-9 5-3 9 9 9 9Zm0 0c0-7 7-11 11-7 4 5-3 7-11 7Z" />
      </svg>
      <svg className="shopping-float shopping-basket" viewBox="0 0 48 48">
        <path d="M7 20h34l-4 22H11L7 20Z" />
        <path d="m14 20 10-13 10 13M19 24v13m10-13v13" />
      </svg>
    </div>
  );
}
