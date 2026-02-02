import Image from "next/image";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <h1>Welcome to My App</h1>
      <p>This is the home page.</p>
    </div>
  );
}
