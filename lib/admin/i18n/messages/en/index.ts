import analytics from "./analytics";
import auth from "./auth";
import board from "./board";
import businesses from "./businesses";
import common from "./common";
import drivers from "./drivers";
import forms from "./forms";
import invoices from "./invoices";
import jobs from "./jobs";
import leads from "./leads";
import overview from "./overview";
import shell from "./shell";
import team from "./team";

/** English is the source of truth: every other language must have the same keys. */
const en = { common, shell, overview, analytics, jobs, board, drivers, businesses, leads, invoices, team, forms, auth };

export default en;
