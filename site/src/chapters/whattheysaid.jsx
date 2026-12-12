import Chapter from "../components/chapters";
import Narration from "../components/narration";
import PixelPortrait from "../components/PixelPortrait";
import useData from "../useData";

const INFLUENCER_LINES = [
  "I'm not even surprised anymore. Watch it before it gets taken down.",
  "This is why I don't trust anyone running for anything.",
  "I said what I said about him in August.",
  "Women in that office: I believe you.",
];
const ASIDES = {
  p_000000: "My first time being seen.",
  p_marsh_denial: "They all say that.",
};

function when(iso) {
  return new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
function joined(iso) {
  return iso
    ? "joined " +
        new Date(iso).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
    : "";
}

// fake accounts have no real person behind them so they get no face.
function Post({ post, text, aside, fake }) {
  return (
    <div className="post">
      <PixelPortrait name={post.handle} blank={fake} size={36} />
      <div className="post-body">
        <p className="label">
          {post.handle} · {when(post.time)}
          {post.account_created && (
            <span className="joined"> · {joined(post.account_created)}</span>
          )}
        </p>
        <p className="post-text">{text}</p>
      </div>
      <p className="mono post-aside">{aside ?? ""}</p>
    </div>
  );
}

export default function WhatTheySaid() {
  const feed = useData("feed.json");
  if (!feed) return null;
  const [first, ...reposts] = feed.fake_wave;
  const denial = feed.denial_thread.find((p) => p.post_id === "p_marsh_denial");
  const reply = feed.denial_thread.find((p) => p.post_id === "p_reply_fake");

  return (
    <Chapter label="iv. what they said">
      <div style={{ marginTop: 40 }}>
        <Narration
          lines={[
            "They believed me so fast. I think they were waiting for me.",
          ]}
        />
      </div>
      <div className="feed">
        <p className="label feed-head">sunday night</p>
        <Post
          post={first}
          text={first.text}
          aside={ASIDES[first.post_id]}
          fake
        />
        {reposts.slice(0, 4).map((p) => (
          <Post key={p.post_id} post={p} text="reposted" fake />
        ))}
        <p className="label feed-more">
          + {reposts.length - 4} more reposts in under 3 minutes
        </p>

        <p className="label feed-head">monday morning</p>
        {feed.influencer_reactions.slice(0, 4).map((p, i) => (
          <Post
            key={p.post_id}
            post={p}
            text={p.text || INFLUENCER_LINES[i]}
            aside={i === 0 ? "She explained me better than I could." : null}
          />
        ))}

        <p className="label feed-head">tuesday</p>
        <Post post={denial} text={denial.text} aside={ASIDES.p_marsh_denial} />
        <div className="reply">
          <Post post={reply} text={reply.text} fake />
        </div>
      </div>
    </Chapter>
  );
}
