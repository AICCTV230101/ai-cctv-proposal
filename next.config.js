/** @type {import('next').NextConfig} */
const nextConfig = {
  // 루트(/)로 들어오면 위저드 화면(public/proposal.html)을 보여줍니다.
  async rewrites() {
    return [{ source: '/', destination: '/proposal.html' }];
  },
};
module.exports = nextConfig;
