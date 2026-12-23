import { Mail, MapPin, Phone } from "lucide-react";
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
    <div className="mt-4 flex flex-col gap-3 border-t pt-4 wrap-anywhere [&_svg]:size-4 [&_svg]:shrink-0">
      {phone && (
        <a
          className="text-primary flex w-fit items-center gap-3 hover:underline"
          href={"tel:" + phone.replace(/^880/, "+880").replace(/[^+0-9]/g, "")}
        >
          <Phone aria-hidden />
          {phone}
        </a>
      )}
      {email && (
        <a
          className="text-primary flex w-fit items-center gap-3 hover:underline"
          href={"mailto:" + email}
        >
          <Mail aria-hidden />
          {email}
        </a>
      )}

      <p className="text-muted-foreground flex items-start gap-3">
        <MapPin className="mt-0.5" aria-label="Office" />
        {office || "Office not listed"}
      </p>
    </div>
  );
}
