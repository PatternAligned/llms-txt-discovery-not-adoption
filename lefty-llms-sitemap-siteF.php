<?php
/**
 * Plugin Name: Lefty llms.txt Sitemap line (experiment)
 * Description: Adds one Sitemap: line to the virtual robots.txt naming the existing root /llms.txt. Nothing else. Preregistered 2026-09-16, paper "Discovery, not adoption" Section 5. Remove this file to end the experiment.
 * Version: 1.0.0
 */
if (!defined('ABSPATH')) exit;
add_filter('robots_txt', function ($output, $public) {
    if (!$public) return $output;
    $line = 'Sitemap: ' . home_url('/llms.txt') . "\n";
    return (strpos($output, $line) === false) ? rtrim($output, "\n") . "\n" . $line : $output;
}, 30, 2);
