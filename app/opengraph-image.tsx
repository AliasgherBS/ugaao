import { ImageResponse } from 'next/og';

export const alt = 'Ugaao — grow something while you work';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F6F4EE',
          color: '#1F2419',
          fontFamily: 'sans-serif',
        }}
      >
        <svg width="190" height="190" viewBox="0 0 200 240">
          <ellipse cx="100" cy="209" rx="38" ry="6" fill="#8A6A4B" opacity="0.32" />
          <path
            d="M100 206 Q100 150 100 74"
            stroke="#4C7A3F"
            strokeWidth="3.6"
            strokeLinecap="round"
            fill="none"
          />
          {[0, 1, 2, 3, 4].map((i) => {
            const y = 190 - i * 26;
            const len = 34 - i * 3;
            return (
              <g key={i}>
                <path
                  d={`M100 ${y} Q${100 - len / 2} ${y - 16} ${100 - len} ${y - 15} Q${100 - len / 2} ${y + 2} 100 ${y} Z`}
                  fill="#4C7A3F"
                />
                <path
                  d={`M100 ${y} Q${100 + len / 2} ${y - 16} ${100 + len} ${y - 15} Q${100 + len / 2} ${y + 2} 100 ${y} Z`}
                  fill="#4C7A3F"
                />
              </g>
            );
          })}
        </svg>
        <div style={{ fontSize: 68, marginTop: 24, letterSpacing: -1 }}>
          Grow something while you work.
        </div>
        <div style={{ fontSize: 30, color: '#5E6657', marginTop: 14 }}>
          A focus timer that lives in a browser tab. No account, nothing leaves your browser.
        </div>
        <div style={{ fontSize: 26, color: '#4C7A3F', marginTop: 34, letterSpacing: 2 }}>UGAAO</div>
      </div>
    ),
    size,
  );
}
