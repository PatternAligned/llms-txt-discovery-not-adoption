<?php
/**
 * Plugin Name: Lefty Context Sitemap (experiment, leftymediaco.com only)
 * Description: Adds a second Sitemap: line to the virtual robots.txt naming /ai-control/context.txt, a byte-identical copy of /ai/llms.txt under a name with no "llms" in it. Preregistered 2026-09-16, paper "Discovery, not adoption" Section 5. Remove this file to end the experiment.
 * Version: 1.0.0
 */
if (!defined('ABSPATH')) exit;
add_filter('robots_txt', function ($output, $public) {
    if (!$public) return $output;
    $line = 'Sitemap: ' . home_url('/ai-control/context.txt') . "\n";
    return (strpos($output, $line) === false) ? rtrim($output, "\n") . "\n" . $line : $output;
}, 30, 2);
