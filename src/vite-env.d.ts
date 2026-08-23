/// <reference types="vite/client" />

declare module '*?script' {
  const path: string;
  export default path;
}

declare module '*?inline' {
  const src: string;
  export default src;
}
