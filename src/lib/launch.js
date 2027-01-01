// What still has to be filled in before `launched` can be true.
export function missingForLaunch(site) {
  const missing = [];
  if (site.name === "Bot Library") missing.push("name");
  for (const key of ["url", "operator", "contactEmail"]) if (!site[key]) missing.push(key);
  if (site.earnsCommission === null) missing.push("earnsCommission");
  if (site.earnsCommission && !site.referralUrl) missing.push("referralUrl");
  return missing;
}
