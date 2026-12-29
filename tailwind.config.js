/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            screens: {
                // Admin portal's middle responsive tier (icon-only sidebar) -
                // doesn't replace any default breakpoint, just adds one.
                amd: "1000px"
            },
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
