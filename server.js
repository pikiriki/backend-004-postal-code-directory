const express = require("express");
const { postalCodes } = require("./data");

const app = express();
const PORT = process.env.PORT || 3000;

const apiInfo = {
  name: "PostalAtlas",
  version: "1.0.0",
  description: "Postal code directory that returns geographical information about Indian postal codes.",
  endpoints: [
    { method: "GET", path: "/", description: "Returns information about this service and its endpoints." },
    { method: "GET", path: "/postal-codes", description: "Returns the complete postal code directory." },
    { method: "GET", path: "/postal-codes/:postalCode", description: "Returns the record for one postal code, for example /postal-codes/110001." },
  ],
};

function getApiInfo(req, res) {
  res.status(200).json(apiInfo);
}

function getPostalCodes(req, res) {
  res.status(200).json({ totalPostalCodes: postalCodes.length, postalCodes });
}

function getPostalCodeByCode(req, res) {
  const requestedPostalCode = req.params.postalCode;
  const record = postalCodes.find((entry) => entry.postalCode === requestedPostalCode);

  if (!record) {
    return res.status(404).json({
      error: "POSTAL_CODE_NOT_FOUND",
      message: "Postal code not found",
      postalCode: requestedPostalCode,
    });
  }

  res.status(200).json(record);
}

app.get("/", getApiInfo);
app.get("/postal-codes", getPostalCodes);
app.get("/postal-codes/:postalCode", getPostalCodeByCode);

app.listen(PORT, () => {
  console.log(`PostalAtlas is listening on http://localhost:${PORT}`);
});
