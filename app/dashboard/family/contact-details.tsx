import { Mail, MapPin, Phone } from "lucide-react";

const link =
  "text-action flex min-h-11 w-fit max-w-full items-center gap-3 hover:underline lg:min-h-8";

/** Phone, email and office, lined up under the person's name. */
export default function ContactDetails({
  phone,
  email,
  office,
}: {
  phone: string;
  email: string;
  office: string;
}) {
  return (
    <div className="mt-1 flex flex-col text-sm wrap-anywhere sm:pl-15 [&_svg]:size-4 [&_svg]:shrink-0">
      {phone && (
        <a
          className={link}
          href={"tel:" + phone.replace(/^880/, "+880").replace(/[^+0-9]/g, "")}
        >
          <Phone aria-hidden />
          {phone}
        </a>
      )}
      {email && (
        <a className={link} href={"mailto:" + email}>
          <Mail aria-hidden />
          {email}
        </a>
      )}
      <p className="text-muted-foreground flex min-h-8 items-center gap-3">
        <MapPin aria-label="Office" />
        {office || "Office not listed"}
      </p>
    </div>
  );
}
