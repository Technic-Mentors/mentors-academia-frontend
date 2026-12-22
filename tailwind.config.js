/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: "#244438",
                    dark: "#315b47"
                }
            },
            keyframes: {
                marquee: {
                    "0%": { transform: "translateX(0)" },
                    "100%": { transform: "translateX(-50%)" }
                }
            },
            animation: {
                marquee: "marquee 26s linear infinite"
            }
        }
    },
    plugins: []
};
