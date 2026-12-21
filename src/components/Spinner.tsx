import styles from './Spinner.module.css';

interface SpinnerProps {
  label?: string;
  overlay?: boolean;
}

export function Spinner({ label = 'Loading', overlay = false }: SpinnerProps) {
  return (
    <output className={overlay ? `${styles.spinner} ${styles.overlay}` : styles.spinner}>
      <span className={styles.wheel} aria-hidden="true" />
      <span>{label}</span>
    </output>
  );
}
