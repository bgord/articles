import { NewspaperDeliveryEmailMax } from "../../modules/preferences/value-objects/newspaper-delivery-email.validation";

export const Form = {
  email: { pattern: { max: NewspaperDeliveryEmailMax }, field: { name: "newspaperDeliveryEmail" } },
};
