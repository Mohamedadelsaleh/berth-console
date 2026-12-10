import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <div className="headline">
        <div className="headline__v">No such box</div>
        <p className="headline__sub">
          That record is not on file. It may have been gated out, or the code is mistyped.
        </p>
      </div>
      <Link href="/containers" className="btn" style={{ marginTop: 12 }}>
        Back to the register
      </Link>
    </div>
  );
}
