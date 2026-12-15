-- Splice v24.1.0 (Build A): Scrub plaintext struggle metadata & sub-second timestamps on existing clergy sanctuary notes
UPDATE pastor_sanctuary_notes
SET topic_code = 'sealed_clergy',
    listener_pref = 'clergy_only',
    peer_walked_opt_in = 0,
    created_at = substr(created_at, 1, 10)
WHERE topic_code != 'sealed_clergy' OR peer_walked_opt_in != 0 OR length(created_at) > 10;