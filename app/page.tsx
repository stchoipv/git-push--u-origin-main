export default function Home() {
  return (
    <div className="card">
      <h1 className="h1">BrainDot 30Q Assessment</h1>
      <p className="p">
        This is a production-ready starter app: Stripe paywall → 30Q test → auto-generated education report (HTML/PDF-friendly).
      </p>
      <div className="hr" />
      <div className="row">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>1) Pay</h2>
          <p className="p">Use Stripe Checkout. After payment, you can take the assessment.</p>
          <a className="btn" href="/assessment">Start Assessment</a>
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>2) Take the 30Q</h2>
          <p className="p">Answer 30 items (Likert 1–5). The system calculates 6 indices and Type ID (1–8192).</p>
          <a className="btn secondary" href="/assessment">Go to Assessment</a>
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>3) View Report</h2>
          <p className="p">Reports are HTML pages designed for browser viewing and printing to PDF.</p>
          <p className="small">You must complete the assessment first.</p>
        </div>
      </div>
    </div>
  );
}
