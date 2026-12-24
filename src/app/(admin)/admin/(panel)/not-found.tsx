import Link from 'next/link';

export default function Missing() { return <><h1>Not found</h1><p className="a-note">This may have been deleted.</p><Link className="a-btn" href="/admin">Overview</Link></>; }
