import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";

const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#60a5fa";

const ABI = [
  { name: "register", type: "function", stateMutability: "nonpayable", inputs: [{ name: "username", type: "string" }, { name: "displayName", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }], outputs: [] },
  { name: "update", type: "function", stateMutability: "nonpayable", inputs: [{ name: "displayName", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }], outputs: [] },
  { name: "getIdentity", type: "function", stateMutability: "view", inputs: [{ name: "addr", type: "address" }], outputs: [{ type: "tuple", components: [{ name: "addr", type: "address" }, { name: "username", type: "string" }, { name: "displayName", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }, { name: "createdAt", type: "uint256" }, { name: "updatedAt", type: "uint256" }] }] },
  { name: "getByUsername", type: "function", stateMutability: "view", inputs: [{ name: "username", type: "string" }], outputs: [{ type: "tuple", components: [{ name: "addr", type: "address" }, { name: "username", type: "string" }, { name: "displayName", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }, { name: "createdAt", type: "uint256" }, { name: "updatedAt", type: "uint256" }] }] },
  { name: "getRecent", type: "function", stateMutability: "view", inputs: [{ name: "count", type: "uint256" }], outputs: [{ type: "tuple[]", components: [{ name: "addr", type: "address" }, { name: "username", type: "string" }, { name: "displayName", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }, { name: "createdAt", type: "uint256" }, { name: "updatedAt", type: "uint256" }] }] },
  { name: "totalIdentities", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#080b14", color: "#e2e8f0", fontFamily: "Inter,sans-serif", padding: "24px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
  title: { fontSize: 24, fontWeight: 700, color: ACCENT },
  tabs: { display: "flex", gap: 8, marginBottom: 24 },
  tab: (a: boolean) => ({ padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer", background: a ? ACCENT : "#1e2533", color: a ? "#000" : "#94a3b8", fontWeight: 600 }),
  card: { background: "#111827", borderRadius: 12, padding: 20, marginBottom: 16, border: "1px solid #1e2533" },
  label: { display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 },
  input: { width: "100%", background: "#1e2533", border: "1px solid #374151", borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, boxSizing: "border-box" as const, marginBottom: 14 },
  btn: { background: ACCENT, color: "#000", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14, marginRight: 8 },
};

type Identity = { addr: string; username: string; displayName: string; bio: string; avatar: string };

function IdentityCard({ id }: { id: Identity }) {
  return (
    <div style={s.card}>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        {id.avatar ? <img src={id.avatar} style={{ width: 48, height: 48, borderRadius: 24, objectFit: "cover" as const }} alt="" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} /> : <div style={{ width: 48, height: 48, borderRadius: 24, background: ACCENT + "33", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: ACCENT }}>{id.displayName[0] || "?"}</div>}
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700 }}>{id.displayName}</div>
          <div style={{ fontSize: 13, color: ACCENT }}>@{id.username}</div>
          {id.bio && <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>{id.bio}</div>}
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>{id.addr.slice(0, 12)}...</div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { isConnected, address } = useAccount();
  const [tab, setTab] = useState<"discover" | "register" | "profile">("discover");
  const [form, setForm] = useState({ username: "", displayName: "", bio: "", avatar: "" });
  const [lookup, setLookup] = useState("");
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: confirming } = useWaitForTransactionReceipt({ hash });
  const { data: recent } = useReadContract({ address: ADDR, abi: ABI, functionName: "getRecent", args: [20n] });
  const { data: myId } = useReadContract({ address: ADDR, abi: ABI, functionName: "getIdentity", args: [address ?? "0x0000000000000000000000000000000000000000"] });
  const { data: lookedUp } = useReadContract({ address: ADDR, abi: ABI, functionName: "getByUsername", args: [lookup] });
  const { data: total } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalIdentities" });
  const hasId = myId && (myId as Identity).username !== "";

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div><div style={s.title}>🪪 ArcID</div><div style={{ fontSize: 13, color: "#64748b" }}>Decentralized identity • {total?.toString() ?? 0} identities</div></div>
        <ConnectButton />
      </div>
      {!isConnected ? <div style={{ textAlign: "center", padding: 60, color: "#64748b" }}>Connect wallet to claim your identity</div> : (
        <>
          <div style={s.tabs}>
            <button style={s.tab(tab === "discover")} onClick={() => setTab("discover")}>Discover</button>
            {!hasId && <button style={s.tab(tab === "register")} onClick={() => setTab("register")}>Register</button>}
            {hasId && <button style={s.tab(tab === "profile")} onClick={() => setTab("profile")}>My Profile</button>}
          </div>
          {tab === "discover" && (
            <div>
              <div style={{ ...s.card, marginBottom: 24 }}>
                <label style={s.label}>Search by username</label>
                <input style={{ ...s.input, marginBottom: 8 }} value={lookup} onChange={e => setLookup(e.target.value)} placeholder="@username..." />
                {lookup && lookedUp && (lookedUp as Identity).username && <IdentityCard id={lookedUp as Identity} />}
              </div>
              {(recent as Identity[])?.filter(id => id.username).map((id, i) => <IdentityCard key={i} id={id} />)}
            </div>
          )}
          {tab === "register" && (
            <div style={s.card}>
              <label style={s.label}>Username (min 3 chars)</label>
              <input style={s.input} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="satoshi" />
              <label style={s.label}>Display Name</label>
              <input style={s.input} value={form.displayName} onChange={e => setForm({ ...form, displayName: e.target.value })} placeholder="Satoshi Nakamoto" />
              <label style={s.label}>Bio</label>
              <textarea style={{ ...s.input, minHeight: 70, resize: "vertical" as const }} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder="Tell the world about yourself..." />
              <label style={s.label}>Avatar URL (optional)</label>
              <input style={s.input} value={form.avatar} onChange={e => setForm({ ...form, avatar: e.target.value })} placeholder="https://..." />
              <button style={{ ...s.btn, opacity: (isPending || confirming) ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "register", args: [form.username, form.displayName, form.bio, form.avatar] })} disabled={isPending || confirming}>
                {isPending || confirming ? "Registering..." : "Claim Identity"}
              </button>
            </div>
          )}
          {tab === "profile" && hasId && <IdentityCard id={myId as Identity} />}
        </>
      )}
    </div>
  );
}
