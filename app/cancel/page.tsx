export default function CancelPage() {
  return (
    <div className="card">
      <h1 className="h1">Checkout canceled</h1>
      <p className="p">No worries — you can start again anytime.</p>
      <a className="btn" href="/start">Go to payment</a>
    </div>
  );
}
