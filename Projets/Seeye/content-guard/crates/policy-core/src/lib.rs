use serde::Serialize;
use url::{Host, Url};

pub const POLICY_VERSION: &str = "fixture-policy-1";

#[derive(Debug, PartialEq, Serialize)]
pub struct Decision {
    pub blocked: bool,
    pub reason: &'static str,
    pub url_risk: f32,
}

pub fn matches(host: &str, domain: &str) -> bool {
    host == domain || host.strip_suffix(domain).is_some_and(|p| p.ends_with('.'))
}

pub fn normalize_domain(domain: &str) -> Result<String, &'static str> {
    if domain.is_empty() || domain.len() > 253 || domain.contains(['/', ':', '@', '?', '#']) {
        return Err("invalid_domain");
    }
    match Host::parse(domain.trim_end_matches('.')).map_err(|_| "invalid_domain")? {
        Host::Domain(d) => Ok(d.to_lowercase()),
        _ => Err("domain_required"),
    }
}

pub fn decide(input: &str, blocked: &[&str], allowed: &[&str]) -> Result<Decision, &'static str> {
    if input.len() > 8192 {
        return Err("url_too_long");
    }
    let url = Url::parse(input).map_err(|_| "malformed_url")?;
    if !matches!(url.scheme(), "http" | "https") {
        return Err("unsupported_scheme");
    }
    let host = url.host_str().ok_or("missing_host")?.trim_end_matches('.');
    let is_match = |rules: &[&str]| -> Result<bool, &'static str> {
        let normalized: Result<Vec<_>, _> = rules.iter().map(|d| normalize_domain(d)).collect();
        Ok(normalized?.iter().any(|d| matches(host, d)))
    };
    // Query values, credentials and fragments never enter the heuristic.
    let signal = format!("{}{}", host, url.path())
        .to_lowercase()
        .replace('3', "e")
        .replace('0', "o");
    let risk = if ["sexy", "explicit", "adult"]
        .iter()
        .any(|k| signal.contains(k))
    {
        0.35
    } else {
        0.0
    };
    let exception = is_match(allowed)?;
    let deny = is_match(blocked)? && !exception;
    Ok(Decision {
        blocked: deny,
        reason: if exception {
            "domain_exception"
        } else if deny {
            "domain_block"
        } else {
            "no_domain_block"
        },
        url_risk: risk,
    })
}

pub fn fixture_decision(input: &str) -> Result<Decision, &'static str> {
    decide(input, &["blocked.example"], &["allowed.blocked.example"])
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn boundaries_and_exceptions() {
        assert!(
            fixture_decision("https://sub.blocked.example")
                .unwrap()
                .blocked
        );
        for u in [
            "https://notblocked.example",
            "https://blocked.example.evil.test",
            "https://allowed.blocked.example",
            "https://x.allowed.blocked.example",
        ] {
            assert!(!fixture_decision(u).unwrap().blocked);
        }
    }
    #[test]
    fn idna_and_case() {
        assert!(
            decide("https://BÜCHER.example./", &["bücher.example"], &[])
                .unwrap()
                .blocked
        );
    }
    #[test]
    fn bad_inputs() {
        for u in ["hello", "file:///a", "https://", "javascript:alert(1)"] {
            assert!(fixture_decision(u).is_err());
        }
        assert!(fixture_decision(&format!("https://example.com/{}", "x".repeat(8200))).is_err());
        assert!(decide("https://example.com", &["example.com/path"], &[]).is_err());
    }
    #[test]
    fn private_parts_ignored_and_signal_not_block() {
        assert_eq!(
            fixture_decision("https://adult:explicit@example.com/?q=sexy#adult")
                .unwrap()
                .url_risk,
            0.0
        );
        let d = fixture_decision("https://shared.example/s3xy").unwrap();
        assert!(!d.blocked);
        assert_eq!(d.url_risk, 0.35);
        assert_eq!(
            fixture_decision("https://shared.example/education")
                .unwrap()
                .url_risk,
            0.0
        );
    }
}
