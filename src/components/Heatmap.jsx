import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { getStatusMeta } from '../utils/status';

export default function Heatmap({ days }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.015,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.6 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { ease: [0.16, 1, 0.3, 1], duration: 0.4 }
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <motion.div
        className="heatmap-grid"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {days.map((d) => {
          const statusMeta = getStatusMeta(d.status);
          const isHovered = hoveredDay === d.day;

          return (
            <motion.div key={d.day} variants={itemVariants} style={{ position: 'relative' }}>
              <Link
                to={`/day/${d.day}`}
                className={`heatmap-cell status-${d.status}`}
                onMouseEnter={() => setHoveredDay(d.day)}
                onMouseLeave={() => setHoveredDay(null)}
                aria-label={`Day ${d.day} - ${statusMeta.label}`}
              >
                {d.day}

                {isHovered && (
                  <motion.div
                    className="tooltip"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    Day {d.day}: {statusMeta.shortLabel}
                  </motion.div>
                )}
              </Link>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
