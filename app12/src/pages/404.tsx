import Link from 'next/link'
import Image from 'next/image'
// import { FourOhFourIcon } from '@app/presentation/components/icons'
import FourOhFourIcon from "public/images/icons/fourOhFour.png"

export default function FourOhFour() {
  return (
    <div
      style={{
        height: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          marginBottom: 70
        }}
      >
        <Image
          src={FourOhFourIcon}
          alt="Picture of the author"
        />
      </div>
      <div
        style={{
          // fontWeight: "bold",
          fontSize:18
        }}
      >
        <Link href="/">
          <a>
            Akses di tolak!
          </a>
        </Link>
      </div>
    </div>
  )
}