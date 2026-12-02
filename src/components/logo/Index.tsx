import LogoImg from "@/assets/logo/logo.svg";
import { Link } from "react-router-dom";

interface LogoProps {
  className: string;
  to: string;
}

const Logo = ({ className, to }: LogoProps) => {
  const styles = "h-[28px] w-auto " + className;

  return (
    <Link to={to} aria-label="Superteam Nigeria home">
      <img
        src={LogoImg}
        alt="Superteam Nigeria"
        width={136}
        height={32}
        decoding="async"
        className={styles}
      />
    </Link>
  );
};

export default Logo;
