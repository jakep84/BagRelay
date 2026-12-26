export const tsaUrl = "https://www.tsa.gov/form/lost-and-found";
export const airports = {
  DCA: {
    code: "DCA", slug:"dca", name:"Ronald Reagan Washington National Airport",
    short:"Reagan National", area:"Arlington, Virginia", phone:"703-417-0110",
    hours:"Monday to Friday, 7:30 AM to 4 PM (except federal holidays)",
    office:"Terminal 1, first floor, near entrance door 2",
    official:"https://www.flyreagan.com/customer-service/dca-lost-and-found",
    report:"https://www.flyreagan.com/form/lost-and-found",
    base:69, local:"Alexandria, Arlington and nearby Northern Virginia",
    release:"Reagan National's official policy permits a designated person to collect confirmed lost property using written authorization and its Property Release Form. Commercial retrieval must still be confirmed before dispatch.",
  },
  IAD: {
    code:"IAD",slug:"iad",name:"Washington Dulles International Airport",
    short:"Dulles International",area:"Dulles, Virginia",phone:"703-572-8479",
    hours:"Monday to Friday, 8 AM to 4 PM (closed weekends)",
    office:"Main terminal, behind baggage claim 2",
    official:"https://www.flydulles.com/customer-service/iad-lost-and-found",
    report:"https://www.flydulles.com/customer-service/iad-lost-and-found",
    base:99,local:"Sterling, Reston, Herndon and nearby Northern Virginia",
    release:"Confirm directly with Dulles Lost & Found that your item is available and that the office will accept a designated courier. The commercial third-party procedure has not yet been independently confirmed.",
  }
} as const;
export type AirportCode = keyof typeof airports;
export function isAirport(value:unknown):value is AirportCode {return value==="DCA"||value==="IAD";}
export const airlines = [
  {name:"American Airlines", lost:"https://www.aa.com/web/i18n/customer-service/contact-american/lost-and-found.html", baggage:"https://www.aa.com/pubcontent/en_US/customer-service/contact-american/baggage.html"},
  {name:"United Airlines", lost:"https://www.united.com/en/us/fly/help.html", baggage:"https://www.united.com/en/us/baggage-tracing/"},
  {name:"Delta Air Lines", lost:"https://www.delta.com/us/en/baggage/delayed-lost-damaged-baggage", baggage:"https://www.delta.com/us/en/baggage/delayed-lost-damaged-baggage"},
] as const;
