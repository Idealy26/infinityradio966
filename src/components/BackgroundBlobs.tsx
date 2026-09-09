export default function BackgroundBlobs() {
  return (
    <>
      <div
        className="gradient-blob"
        style={{
          width: 600,
          height: 600,
          background: 'radial-gradient(circle, #FF4D6D, transparent)',
          top: -200,
          left: -200,
          animationDelay: '0s',
        }}
      />
      <div
        className="gradient-blob"
        style={{
          width: 500,
          height: 500,
          background: 'radial-gradient(circle, #7B61FF, transparent)',
          top: '40vh',
          right: -150,
          animationDelay: '-4s',
        }}
      />
      <div
        className="gradient-blob"
        style={{
          width: 400,
          height: 400,
          background: 'radial-gradient(circle, #F7B731, transparent)',
          bottom: 100,
          left: '30%',
          animationDelay: '-8s',
          opacity: 0.07,
        }}
      />
    </>
  );
}