import { ImageResponse } from "next/og";

export const alt =
  "Verisk helps compare products on Daraz Nepal and Hamrobazaar.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "62px 70px",
          backgroundColor: "#0b0d0b",
          backgroundImage:
            "radial-gradient(circle at 82% 18%, rgba(70, 125, 82, 0.34), transparent 34%), radial-gradient(circle at 8% 96%, rgba(45, 70, 49, 0.38), transparent 42%)",
          color: "#f4f4ef",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}
        >
          <div
            style={{
              width: "46px",
              height: "46px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid #44614b",
              borderRadius: "14px",
              background: "rgba(167, 243, 196, 0.1)",
              color: "#a7f3c4",
              fontSize: "26px",
              fontWeight: 700,
            }}
          >
            v
          </div>
          <span
            style={{
              color: "#f4f4ef",
              fontSize: "28px",
              fontWeight: 700,
              letterSpacing: "-1px",
            }}
          >
            verisk
          </span>
          <span
            style={{
              marginLeft: "auto",
              color: "#92958e",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "2px",
            }}
          >
            INDEPENDENT PRODUCT COMPARISON
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "13px",
          }}
        >
          <div
            style={{
              color: "#f4f4ef",
              fontSize: "68px",
              fontWeight: 700,
              letterSpacing: "-3px",
              lineHeight: 1.04,
            }}
          >
            Find the right buy.
          </div>
          <div
            style={{
              color: "#a7f3c4",
              fontSize: "42px",
              fontWeight: 600,
              lineHeight: 1.1,
            }}
          >
            Without the guesswork.
          </div>
          <div
            style={{
              color: "#b7bbb3",
              fontSize: "22px",
              marginTop: "5px",
            }}
          >
            Compare products from Daraz Nepal and Hamrobazaar
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          {["DARAZ NEPAL", "HAMROBAZAAR"].map((source) => (
            <span
              key={source}
              style={{
                border: "1px solid #344037",
                borderRadius: "999px",
                background: "rgba(167, 243, 196, 0.06)",
                color: "#c5e9cf",
                fontSize: "13px",
                fontWeight: 700,
                letterSpacing: "1px",
                padding: "10px 15px",
              }}
            >
              {source}
            </span>
          ))}
        </div>
      </div>
    ),
    size
  );
}
