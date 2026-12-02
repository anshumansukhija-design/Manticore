"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  saveSellerApplicationTest,
} from "@/app/seller/apply/actions";

import {
  sellerApplicationInputSchema,
  type SellerApplicationInput,
} from "@/lib/server/auth/seller-application-input";

import {
  DEMO_STORAGE_KEY,
  parseDemoSellerApplication,
  changeDemoSellerApplication,
  type DemoSellerApplication,
} from "@/lib/seller-application-demo";

import type {
  SellerApplicationView,
  SellerApplicationViewResult,
} from "@/lib/server/services/seller-application-service";

const statusLabels = {
  draft: "Draft",
  submitted: "Submitted",
  underReview: "Under review",
  needsInformation: "Information required",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

const buttonClass =
  "min-h-11 rounded-lg border border-[#315b45] " +
  "px-4 py-2 font-semibold text-[#315b45] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-[#315b45] disabled:opacity-50";

const primaryClass =
  buttonClass + " bg-[#315b45] !text-white";

const fieldClass =
  "min-h-11 w-full rounded-lg border border-neutral-400 " +
  "bg-white px-3 py-2 text-neutral-900 " +
  "focus-visible:outline-2 focus-visible:outline-[#315b45]";

const subscribeToHydration = () => () => {};
const hydratedSnapshot = () => true;
const serverSnapshot = () => false;

export function SellerApplicationForm({
  mode,
  initial,
  feedback = [],
}: {
  mode: "demo" | "test";
  initial: SellerApplicationViewResult | null;
  feedback?: readonly ("businessNameCorrection" | "sellerTypeCorrection")[];
}) {
  const isDemo = mode === "demo";
  const router = useRouter();
  const serverApplication = initial?.ok ? initial.application : null;

  const [demo, setDemo] =
    useState<DemoSellerApplication | null>(null);

  const [application, setApplication] =
    useState<SellerApplicationView | null>(
      initial?.ok ? initial.application : null,
    );

  const [businessName, setBusinessName] =
    useState(
      initial?.ok && initial.application
        ? initial.application.businessName
        : isDemo ? "Example Seller" : "",
    );

  const [sellerType, setSellerType] =
    useState<SellerApplicationInput["sellerType"]>(
      initial?.ok && initial.application
        ? initial.application.sellerType
        : "business",
    );

  const serverVersion = serverApplication ? `${serverApplication.applicationId}:${serverApplication.updatedAt}` : null;
  const [lastServerVersion, setLastServerVersion] = useState(serverVersion);
  if (!isDemo && serverVersion !== lastServerVersion) {
    setLastServerVersion(serverVersion);
    setApplication(serverApplication);
    setBusinessName(serverApplication?.businessName ?? "");
    setSellerType(serverApplication?.sellerType ?? "business");
  }

  const [submitting, setBusy] = useState(false);
  const hydrated = useSyncExternalStore(subscribeToHydration, hydratedSnapshot, serverSnapshot);
  const busy = submitting || !hydrated;
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const status = isDemo
    ? demo?.status
    : application?.status;

  const version = isDemo
    ? demo?.version
    : application?.applicationVersion;

  const available =
    isDemo || initial?.ok === true;

  const editable =
    available &&
    (!status ||
      status === "draft" ||
      (!isDemo && status === "needsInformation") ||
      status === "withdrawn");

  const dirty = isDemo && demo?.status === "draft" &&
    (
      demo.businessName !== businessName.trim() ||
      demo.sellerType !== sellerType
    );

  function reportError(value: string) {
    setMessage("");
    setError(value);
  }

  function reportSuccess(value: string) {
    setError("");
    setMessage(value);
  }

  function loadDemo(record: DemoSellerApplication) {
    setDemo(record);
    setBusinessName(record.businessName);
    setSellerType(record.sellerType);
  }

  function persistDemo(
    action: "save" | "submit" | "withdraw",
  ) {
    const next = changeDemoSellerApplication(
      demo,
      action,
      { businessName, sellerType },
    );

    if (!next) {
      reportError(
        "Check your example details and save the draft before continuing.",
      );
      return;
    }

    try {
      sessionStorage.setItem(
        DEMO_STORAGE_KEY,
        JSON.stringify(next),
      );
    } catch {
      reportError(
        "Browser storage is unavailable. The example was not saved.",
      );
      return;
    }

    loadDemo(next);

    reportSuccess(
      action === "save"
        ? "Example draft saved in this browser tab."
        : action === "submit"
          ? "Example submission simulated. No real application was sent."
          : "Example application withdrawn.",
    );
  }

  function resumeDemo() {
    try {
      const record = parseDemoSellerApplication(
        sessionStorage.getItem(DEMO_STORAGE_KEY),
      );

      if (!record) {
        reportError("No valid saved example was found.");
        return;
      }

      loadDemo(record);
      reportSuccess("Saved example restored.");
    } catch {
      reportError("Browser storage is unavailable.");
    }
  }

  function resetDemo() {
    try {
      sessionStorage.removeItem(DEMO_STORAGE_KEY);

      setDemo(null);
      setBusinessName("Example Seller");
      setSellerType("business");

      reportSuccess("Example application reset.");
    } catch {
      reportError("Could not reset browser storage.");
    }
  }

  async function save(operation: "save" | "submit" | "withdraw" = "save") {
    if (busy || (operation === "withdraw" ? isDemo || status !== "submitted" : !editable)) return;

    const parsed =
      sellerApplicationInputSchema.safeParse({
        businessName,
        sellerType,
      });

    if (!parsed.success && operation !== "withdraw") {
      reportError(
        "Enter a business name between 2 and 160 characters and select a seller type.",
      );
      return;
    }

    if (isDemo) {
      persistDemo("save");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const target = application && {
        applicationId: application.applicationId, expectedUpdatedAt: application.updatedAt,
      };
      const details = parsed.success ? parsed.data : undefined;
      const command = operation === "withdraw"
        ? target && { ...target, action: "withdraw" }
        : operation === "submit" || status === "needsInformation"
          ? target && { ...target, ...details, action: "submit" }
          : status === "draft"
            ? target && { ...target, ...details, action: "edit" }
            : { ...details, action: "create" };
      if (!command) return;
      const result = await saveSellerApplicationTest(command);

      if (!result.ok) {
        reportError(
          result.code === "conflict"
            ? "The application changed. Reload before retrying."
            : result.code === "invalid"
              ? "Check the business details."
              : "The test operation could not be confirmed. Reload to check the current status.",
        );

        return;
      }

      if (!result.application) {
        reportError("No application was returned.");
        return;
      }

      setApplication(result.application);
      setBusinessName(result.application.businessName);
      setSellerType(result.application.sellerType);
      router.refresh();

      reportSuccess(command.action === "submit" ? "Test application submitted."
        : command.action === "withdraw" ? "Test application withdrawn." : "Test database draft saved.");
    } catch {
      reportError(
        "The save result could not be confirmed. Reload before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }

  const stages = [
    {
      name: "Business details",
      detail: status
        ? "Details recorded"
        : "Start your example or test draft",
    },
    {
      name: "Verification",
      detail: "Not available for live use",
    },
    {
      name: "Seller agreements",
      detail: "Awaiting approved terms and authorization",
    },
    {
      name: "Review and approval",
      detail: "Live review and approval disabled",
    },
  ];

  return (
    <div className="space-y-6">
      <section
        aria-label="Environment notice"
        className="rounded-xl border border-[#a9baad] bg-[#e8eee5] p-4"
      >
        <h2 className="font-semibold text-[#244532]">
          {isDemo
            ? "Interactive seller demo"
            : "Isolated development test"}
        </h2>

        <p className="mt-1 leading-6 text-neutral-800">
          {isDemo
            ? "Use fictional details only. This example stays in your browser tab and cannot create a real seller account, agreement, shop or payment obligation."
            : "Authenticated operations use only the isolated test database. Test submission does not register a marketplace seller. Approval is disabled."}
        </p>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside
          aria-label="Application progress"
          className="rounded-2xl border border-[#e8e6df] bg-white p-5"
        >
          <h2 className="mb-4 text-lg font-semibold">
            Application progress
          </h2>

          <ol className="space-y-5">
            {stages.map((stage, index) => (
              <li
                key={stage.name}
                className="flex items-start gap-3"
              >
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e8eee5] font-bold text-[#244532]"
                >
                  {index + 1}
                </span>

                <div>
                  <p className="font-medium">
                    {stage.name}
                  </p>
                  <p className="mt-1 text-sm leading-5 text-neutral-600">
                    {stage.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </aside>

        <section
          aria-labelledby="application-heading"
          className="min-w-0 rounded-2xl border border-[#e8e6df] bg-white p-5 sm:p-8"
          aria-busy={busy}
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="application-heading"
                className="text-xl font-semibold"
              >
                Business details
              </h2>

              {version && (
                <p className="mt-1 text-sm text-neutral-600">
                  Application version {version}
                </p>
              )}
            </div>

            <span className="rounded-full bg-[#e8eee5] px-3 py-2 text-sm font-semibold text-[#244532]">
              {status
                ? (isDemo ? "Example: " : "") +
                  statusLabels[status]
                : "Not started"}
            </span>
          </div>

          {!available ? (
            <div className="space-y-3">
              <p role="status" className="leading-6">
                {initial && !initial.ok &&
                  initial.code === "unauthenticated"
                  ? "An authenticated test account is required."
                  : "The test application is unavailable. No data has been changed."}
              </p>

              <Link
                href="/"
                className="inline-block min-h-11 py-3 text-[#315b45] underline"
              >
                Return to marketplace
              </Link>
            </div>
          ) : (
            <form
              onSubmit={event => {
                event.preventDefault();
                void save();
              }}
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="seller-business-name"
                  className="mb-2 block font-semibold"
                >
                  Business or trading name
                </label>

                <input
                  id="seller-business-name"
                  className={fieldClass}
                  value={businessName}
                  onChange={event => {
                    setBusinessName(event.target.value);
                    setMessage("");
                  }}
                  minLength={2}
                  maxLength={160}
                  required
                  disabled={!editable || busy}
                  autoComplete="off"
                  aria-describedby="seller-name-help"
                />

                <p
                  id="seller-name-help"
                  className="mt-2 text-sm text-neutral-600"
                >
                  {isDemo
                    ? "Enter a fictional business name."
                    : "Enter the test business name."}
                </p>
              </div>

              <fieldset disabled={!editable || busy}>
                <legend className="mb-2 font-semibold">
                  Seller type
                </legend>

                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    ["individual", "Individual seller"],
                    ["business", "Business entity"],
                  ] as const).map(([value, label]) => (
                    <label
                      key={value}
                      className="flex min-h-12 items-center gap-3 rounded-lg border border-neutral-400 p-3"
                    >
                      <input
                        type="radio"
                        name="sellerType"
                        value={value}
                        checked={sellerType === value}
                        onChange={() => {
                          setSellerType(value);
                          setMessage("");
                        }}
                        className="h-5 w-5 accent-[#315b45]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {!isDemo && application && <dl className="grid gap-1 text-sm sm:grid-cols-[auto_1fr]">
                <dt>Application version</dt><dd>{application.applicationVersion}</dd>
                {application.submittedAt && <><dt>Last submitted</dt><dd><time dateTime={application.submittedAt}>{application.submittedAt}</time></dd></>}
                <dt>Last updated</dt><dd><time dateTime={application.updatedAt}>{application.updatedAt}</time></dd>
              </dl>}

              {status === "needsInformation" && (
                <section aria-label="Requested corrections" className="rounded-lg bg-[#f3f2ec] p-3 leading-6">
                  <p>Corrections are required before test resubmission.</p>
                  {feedback.length > 0 && <ul className="list-disc pl-5">
                    {feedback.map(code => <li key={code}>{code === "businessNameCorrection"
                      ? "Correct the business name on your application."
                      : "Correct the seller type on your application."}</li>)}
                  </ul>}
                </section>
              )}

              <div className="flex flex-wrap gap-3">
                {editable && (
                  <button
                    type="submit"
                    className={primaryClass}
                    disabled={busy}
                  >
                    {busy
                      ? "Working…"
                      : status === "withdrawn"
                        ? "Start new draft"
                        : status === "needsInformation" ? "Resubmit test application" : "Save draft"}
                  </button>
                )}

                {isDemo && (
                  <button
                    type="button"
                    className={buttonClass}
                    onClick={resumeDemo}
                  >
                    Resume example
                  </button>
                )}

                {!isDemo && status === "draft" && <button type="button" className={buttonClass}
                  disabled={busy} onClick={() => save("submit")}>Submit test application</button>}
                {!isDemo && status === "submitted" && <button type="button" className={buttonClass}
                  disabled={busy} onClick={() => save("withdraw")}>Withdraw test application</button>}
                {isDemo && status === "draft" && (
                  <button
                    type="button"
                    className={buttonClass}
                    disabled={dirty}
                    onClick={() => persistDemo("submit")}
                  >
                    Simulate submission
                  </button>
                )}

                {isDemo && status === "submitted" && (
                  <button
                    type="button"
                    className={buttonClass}
                    onClick={() => persistDemo("withdraw")}
                  >
                    Withdraw example
                  </button>
                )}

                {isDemo && (
                  <button
                    type="button"
                    className={buttonClass}
                    onClick={resetDemo}
                  >
                    Reset example
                  </button>
                )}
              </div>

              {dirty && (
                <p className="text-sm text-neutral-700">
                  Save your changes before simulating submission.
                </p>
              )}

              <p className="text-sm leading-6 text-neutral-600">
                Real submission, verification document
                uploads, legal acceptance and approval
                are not enabled.
              </p>
            </form>
          )}

          <div
            role="status"
            aria-live="polite"
            className="mt-4 text-[#244532]"
          >
            {message}
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-red-900"
            >
              {error}{" "}
              {error.includes("Reload") && <button type="button" className="underline"
                onClick={() => window.location.reload()}>Reload application</button>}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
